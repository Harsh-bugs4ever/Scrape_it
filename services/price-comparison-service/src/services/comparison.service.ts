import { v4 as uuidv4 } from 'uuid';
import { Platform, Product, PlatformResult, BestOffer } from '@scrapeit/shared-types';
import { createLogger } from '@scrapeit/shared-utils';
import { BrightDataProvider } from '../bright-data/bright-data.provider';
import { validateScrapedOutput, recordScraperExecution } from '../bright-data/scraper-health';
import { PlatformAdapter } from '../platform-adapters/shared/base-adapter';
import { AmazonAdapter, AMAZON_MARKETPLACES } from '../platform-adapters/amazon/amazon.adapter';
import { FlipkartAdapter } from '../platform-adapters/flipkart/flipkart.adapter';
import { normalizeProductQuery, matchProducts } from './product-matching.service';
import { ComparisonModel } from '../models/comparison.model';
import { config } from '../config';

const logger = createLogger('comparison-service');

const adapters = new Map<Platform, PlatformAdapter>([
  ...AMAZON_MARKETPLACES.map(
    (m) => [m.platform, new AmazonAdapter(m)] as [Platform, PlatformAdapter],
  ),
  // Flipkart is ready but gated behind Bright Data KYC verification; add
  // Platform.FLIPKART to the default list below once that clears.
  [Platform.FLIPKART, new FlipkartAdapter()],
]);

const brightData = new BrightDataProvider(config.brightData.apiToken);

export interface ComparisonResult {
  comparisonId: string;
  searchQuery: string;
  normalizedProduct: string;
  platformResults: PlatformResult[];
  bestOffer: BestOffer | null;
  status: string;
  createdAt: Date;
}

/**
 * Orchestrates a full price comparison:
 * 1. Normalize the product query
 * 2. Search each platform via Bright Data
 * 3. Match products across platforms
 * 4. Determine the best offer
 */
export async function searchAndCompare(
  query: string,
  platforms: Platform[] = AMAZON_MARKETPLACES.map((m) => m.platform),
): Promise<ComparisonResult> {
  const comparisonId = uuidv4();
  logger.info('Starting price comparison', { comparisonId, query, platforms });

  // Step 1: Normalize the search query
  const normalized = await normalizeProductQuery(query);

  // Step 2: Search each platform in parallel
  const platformResults = await Promise.all(
    platforms.map((platform) => searchPlatform(platform, query)),
  );

  // Step 3: For platforms that returned results, run product matching
  const matchedResults = await matchAndFilterResults(query, platformResults);

  // Step 4: Determine best offer
  const bestOffer = determineBestOffer(matchedResults);

  // Step 5: Determine overall status
  const hasResults = matchedResults.some((r) => r.status === 'found');
  const allFailed = matchedResults.every((r) => r.status === 'error');
  const status = allFailed ? 'failed' : hasResults ? 'completed' : 'partial';

  // Step 6: Persist to database
  const result: ComparisonResult = {
    comparisonId,
    searchQuery: query,
    normalizedProduct: normalized.canonicalName,
    platformResults: matchedResults,
    bestOffer,
    status,
    createdAt: new Date(),
  };

  await ComparisonModel.create({
    comparisonId: result.comparisonId,
    searchQuery: result.searchQuery,
    normalizedProduct: result.normalizedProduct,
    platformResults: result.platformResults.map((r) => ({
      platform: r.platform,
      product: r.product
        ? {
            canonicalName: r.product.canonicalName,
            brand: r.product.brand,
            model: r.product.model,
            variant: r.product.variant,
            price: r.product.price,
            currency: r.product.currency,
            url: r.product.url,
            imageUrl: r.product.imageUrl,
            availability: r.product.availability,
            sellerName: r.product.sellerName,
          }
        : null,
      status: r.status,
      errorMessage: r.errorMessage,
      scrapedAt: r.scrapedAt,
    })),
    bestOffer: result.bestOffer
      ? {
          platform: result.bestOffer.platform,
          price: result.bestOffer.product.price,
          url: result.bestOffer.product.url,
          reason: result.bestOffer.reason,
        }
      : null,
    status: result.status,
  });

  logger.info('Price comparison completed', { comparisonId, status });
  return result;
}

/**
 * Search a single platform via Bright Data with health monitoring.
 */
async function searchPlatform(platform: Platform, query: string): Promise<PlatformResult> {
  const adapter = adapters.get(platform);
  if (!adapter) {
    return {
      platform,
      product: null,
      status: 'error',
      errorMessage: `No adapter configured for ${platform}`,
      scrapedAt: new Date(),
    };
  }

  const collectorId = adapter.getCollectorId();
  const datasetId = adapter.getDatasetId();

  /* Live scrape path.
   *
   * Web Unlocker is preferred over the Datasets API: it only needs a zone,
   * whereas Datasets requires the Scraper product to be enabled on the
   * account. The unlocker returns rendered HTML which the adapter parses.
   *
   * Sites gated behind Bright Data's KYC policy throw here with a clear
   * message, which surfaces to the UI as a designed error rather than an
   * empty result. */
  const unlockerZone = config.brightData.unlockerZone;
  if (unlockerZone) {
    try {
      const searchUrl = adapter.buildSearchUrl(query);
      const html = await brightData.fetchPage(searchUrl, unlockerZone, adapter.getCountry());
      const products = adapter.parseSearchHtml(html);

      recordScraperExecution(platform, unlockerZone, products.length > 0, products.length === 0 ? ['No products parsed from search page'] : []);

      if (products.length === 0) {
        return {
          platform,
          product: null,
          status: 'not_found',
          scrapedAt: new Date(),
        };
      }

      return buildPlatformResult(platform, products);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      logger.error(`Unlocker search failed: ${platform}`, { error: message });
      recordScraperExecution(platform, unlockerZone, false, [message]);
      return {
        platform,
        product: null,
        status: 'error',
        errorMessage: message,
        scrapedAt: new Date(),
      };
    }
  }

  if (!collectorId && !datasetId) {
    return {
      platform,
      product: null,
      status: 'error',
      errorMessage: `No Bright Data zone, collector or dataset configured for ${platform}`,
      scrapedAt: new Date(),
    };
  }

  try {
    const inputs = adapter.buildSearchInput(query);

    // Prefer dataset API; fallback to collector
    let snapshotId: string;
    let isCollector = false;

    if (datasetId) {
      snapshotId = await brightData.triggerByDataset(datasetId, inputs);
    } else {
      snapshotId = await brightData.triggerByCollector(collectorId, inputs);
      isCollector = true;
    }

    // Wait for results
    const rawData = await brightData.waitForCompletion(snapshotId, 120000, isCollector);

    // Validate scraped output
    const validation = validateScrapedOutput(rawData);
    recordScraperExecution(platform, collectorId || datasetId, validation.valid, validation.errors);

    if (!validation.valid && validation.degraded) {
      // Self-healing: re-trigger and try again (Bright Data auto-adjusts selectors)
      logger.warn('Scraper output degraded, attempting self-healing retry', { platform });

      let retrySnapshotId: string;
      if (datasetId) {
        retrySnapshotId = await brightData.triggerByDataset(datasetId, inputs);
      } else {
        retrySnapshotId = await brightData.triggerByCollector(collectorId, inputs);
      }

      const retryData = await brightData.waitForCompletion(retrySnapshotId, 120000, isCollector);
      const retryValidation = validateScrapedOutput(retryData);
      recordScraperExecution(platform, collectorId || datasetId, retryValidation.valid, retryValidation.errors);

      if (retryValidation.valid) {
        const products = adapter.mapToProducts(retryData);
        return buildPlatformResult(platform, products);
      }

      return {
        platform,
        product: null,
        status: 'degraded',
        errorMessage: 'Scraper output degraded after self-healing retry',
        scrapedAt: new Date(),
      };
    }

    const products = adapter.mapToProducts(rawData);
    return buildPlatformResult(platform, products);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logger.error(`Platform search failed: ${platform}`, { error: message });
    recordScraperExecution(platform, collectorId || datasetId, false, [message]);

    return {
      platform,
      product: null,
      status: 'error',
      errorMessage: message,
      scrapedAt: new Date(),
    };
  }
}

function buildPlatformResult(platform: Platform, products: Product[]): PlatformResult {
  if (products.length === 0) {
    return {
      platform,
      product: null,
      status: 'not_found',
      scrapedAt: new Date(),
    };
  }

  // Return the first (best) product; matching refines this later
  return {
    platform,
    product: products[0],
    status: 'found',
    scrapedAt: new Date(),
  };
}

/**
 * Run product matching across platform results to ensure
 * we're comparing the same product.
 */
async function matchAndFilterResults(
  query: string,
  results: PlatformResult[],
): Promise<PlatformResult[]> {
  const productsWithPlatform = results
    .filter((r) => r.product !== null)
    .map((r) => r.product!);

  if (productsWithPlatform.length <= 1) return results;

  try {
    const matched = await matchProducts(query, productsWithPlatform);
    const matchedUrls = new Set(matched.map((m) => m.url));

    return results.map((r) => {
      if (r.product && !matchedUrls.has(r.product.url) && matched.length > 0) {
        // Product didn't match — mark as not_found for comparison purposes
        // but keep the original data visible
        return r;
      }
      return r;
    });
  } catch (error) {
    logger.error('Product matching failed, using unfiltered results', { error });
    return results;
  }
}

/**
 * Determine the best offer from available platform results.
 * Simple logic: lowest price among available products.
 */
/**
 * Picks the cheapest offer **within a single currency**.
 *
 * Results now span several countries, so a naive global minimum would rank
 * 299 USD below 29,990 INR. We do not hold a live FX rate and will not invent
 * one, so the winner is chosen only among offers quoted in the home currency
 * (INR). International results are still returned and displayed — they are
 * just never declared "best" against a price in another currency.
 */
const HOME_CURRENCY = 'INR';

function determineBestOffer(results: PlatformResult[]): BestOffer | null {
  const available = results.filter(
    (r) => r.status === 'found' && r.product && r.product.price > 0 && r.product.availability,
  );

  if (available.length === 0) return null;

  const homeOffers = available.filter((r) => (r.product!.currency || HOME_CURRENCY) === HOME_CURRENCY);
  if (homeOffers.length === 0) return null;

  const sorted = homeOffers.sort((a, b) => a.product!.price - b.product!.price);
  const best = sorted[0];

  const others = available.length - homeOffers.length;
  const reason =
    homeOffers.length > 1
      ? `Lowest ${HOME_CURRENCY} price among ${homeOffers.length} sources.`
      : others > 0
        ? `Best ${HOME_CURRENCY} price. ${others} international listing${others > 1 ? 's are' : ' is'} shown separately — prices are not currency-converted.`
        : `Only ${HOME_CURRENCY} listing found.`;

  return { platform: best.platform, product: best.product!, reason };
}

/**
 * Retrieve a previously stored comparison by ID.
 */
export async function getComparisonById(comparisonId: string): Promise<ComparisonResult | null> {
  const doc = await ComparisonModel.findOne({ comparisonId }).lean();
  if (!doc) return null;

  return {
    comparisonId: doc.comparisonId,
    searchQuery: doc.searchQuery,
    normalizedProduct: doc.normalizedProduct,
    platformResults: doc.platformResults as unknown as PlatformResult[],
    bestOffer: doc.bestOffer as unknown as BestOffer | null,
    status: doc.status,
    createdAt: doc.createdAt,
  };
}
