import { Platform, Product } from '@scrapeit/shared-types';
import { PlatformAdapter } from '../shared/base-adapter';
import { config } from '../../config';

interface AmazonRawProduct {
  title?: string;
  name?: string;
  price?: number | string;
  final_price?: number | string;
  initial_price?: number | string;
  currency?: string;
  url?: string;
  link?: string;
  asin?: string;
  image?: string;
  images?: string[];
  in_stock?: boolean;
  availability?: string;
  seller_name?: string;
  brand?: string;
  rating?: number;
}

export interface MarketplaceConfig {
  platform: Platform;
  domain: string;
  /** ISO country code for the Web Unlocker exit node. */
  country: string;
  currency: string;
}

/** Every Amazon marketplace this app can reach. Each is scraped through an
 *  exit node in that country, which is what makes the store return local
 *  pricing and local availability rather than the requester's region. */
export const AMAZON_MARKETPLACES: MarketplaceConfig[] = [
  { platform: Platform.AMAZON, domain: 'www.amazon.in', country: 'in', currency: 'INR' },
  { platform: Platform.AMAZON_US, domain: 'www.amazon.com', country: 'us', currency: 'USD' },
  { platform: Platform.AMAZON_UK, domain: 'www.amazon.co.uk', country: 'gb', currency: 'GBP' },
  { platform: Platform.AMAZON_DE, domain: 'www.amazon.de', country: 'de', currency: 'EUR' },
  { platform: Platform.AMAZON_AE, domain: 'www.amazon.ae', country: 'ae', currency: 'AED' },
];

/** Amazon serves search results server-side, so raw HTML from the Web
 *  Unlocker zone already contains every product — no JS execution needed. */
export class AmazonAdapter implements PlatformAdapter {
  readonly platformName: string;
  private marketplace: MarketplaceConfig;

  constructor(marketplace: MarketplaceConfig = AMAZON_MARKETPLACES[0]) {
    this.marketplace = marketplace;
    this.platformName = marketplace.platform;
  }

  buildSearchUrl(query: string): string {
    return `https://${this.marketplace.domain}/s?k=${encodeURIComponent(query)}`;
  }

  getCountry(): string {
    return this.marketplace.country;
  }

  getCurrency(): string {
    return this.marketplace.currency;
  }

  /**
   * Each result is a block keyed by `data-asin`. We split on that boundary and
   * pull title, price, image and link out of each block independently, so one
   * malformed card cannot take down the whole parse.
   */
  parseSearchHtml(html: string): Product[] {
    const products: Product[] = [];
    const blocks = html.split(/data-asin="/).slice(1);

    for (const raw of blocks) {
      const asinMatch = raw.match(/^([A-Z0-9]{10})"/);
      if (!asinMatch) continue;
      const asin = asinMatch[1];

      // Skip sponsored placements — they are ads, not search relevance.
      if (/AdHolder|puis-sponsored-label/.test(raw.slice(0, 4000))) continue;

      const block = raw.slice(0, 12000);

      const priceMatch = block.match(/a-price-whole">([\d.,]+)/);
      if (!priceMatch) continue;
      // amazon.de groups thousands with '.', everywhere else uses ','.
      const price = parseInt(priceMatch[1].replace(/[.,]/g, ''), 10);
      if (!Number.isFinite(price) || price <= 0) continue;

      // The product image's alt text carries the cleanest full title.
      const title =
        block.match(/class="s-image"[^>]*alt="([^"]{12,300})"/)?.[1] ??
        block.match(/<h2[^>]*>[\s\S]{0,400}?<span[^>]*>([^<]{12,300})<\/span>/)?.[1];
      if (!title) continue;

      const decoded = decodeEntities(title).trim();
      // Amazon injects interstitial rows that carry a price but no product.
      if (/^Check each product page/i.test(decoded)) continue;

      const imageUrl = block.match(/class="s-image"[^>]*src="([^"]+)"/)?.[1];
      const outOfStock = /Currently unavailable|Out of stock/i.test(block);

      products.push({
        canonicalName: decoded,
        brand: decoded.split(' ')[0] ?? '',
        model: '',
        variant: '',
        platform: this.marketplace.platform,
        price,
        currency: this.marketplace.currency,
        url: `https://${this.marketplace.domain}/dp/${asin}`,
        imageUrl,
        availability: !outOfStock,
        scrapedAt: new Date(),
      });
    }

    return products;
  }

  /* ── Datasets API path — unused while the account runs on Web Unlocker ── */

  getCollectorId(): string {
    return config.brightData.amazonCollectorId;
  }

  getDatasetId(): string {
    return config.brightData.amazonDatasetId;
  }

  buildSearchInput(query: string): Array<Record<string, unknown>> {
    return [{ keyword: query, url: `https://${this.marketplace.domain}`, pages_to_search: 1 }];
  }

  mapToProducts(rawData: unknown[]): Product[] {
    return (rawData as AmazonRawProduct[])
      .filter((item) => item && (item.title || item.name))
      .map((item) => this.mapSingleProduct(item));
  }

  private mapSingleProduct(item: AmazonRawProduct): Product {
    const price = this.extractPrice(item.final_price || item.price || item.initial_price);
    const title = item.title || item.name || '';

    return {
      canonicalName: title,
      brand: item.brand || title.split(' ')[0] || '',
      model: '',
      variant: '',
      platform: this.marketplace.platform,
      price,
      currency: item.currency || this.marketplace.currency,
      url: item.url || item.link || (item.asin ? `https://${this.marketplace.domain}/dp/${item.asin}` : ''),
      imageUrl: item.image || item.images?.[0],
      availability: item.in_stock ?? !/unavailable|out of stock/i.test(item.availability || ''),
      sellerName: item.seller_name,
      scrapedAt: new Date(),
    };
  }

  private extractPrice(value: number | string | undefined): number {
    if (typeof value === 'number') return value;
    if (!value) return 0;
    const digits = String(value).replace(/[^\d.]/g, '');
    const parsed = parseFloat(digits);
    return Number.isFinite(parsed) ? parsed : 0;
  }
}

function decodeEntities(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ');
}
