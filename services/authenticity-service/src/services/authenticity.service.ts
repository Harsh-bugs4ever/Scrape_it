import { v4 as uuidv4 } from 'uuid';
import { Platform, TrustAnalysis, Seller } from '@deallens/shared-types';
import { createLogger } from '@deallens/shared-utils';
import { analyzeSentiment } from '../review-analysis/sentiment/sentiment-analyzer';
import { detectRepetitiveReviews } from '../review-analysis/repetition/repetition-detector';
import {
  calculateTrustScore,
  METHODOLOGY_VERSION,
} from '../review-analysis/scoring/trust-score-calculator';
import { TrustAnalysisModel } from '../models/trust-analysis.model';
import { config } from '../config';

const logger = createLogger('authenticity-service');

/**
 * Analyze seller trustworthiness based on reviews.
 *
 * Pipeline:
 * 1. Collect reviews (via Bright Data or provided)
 * 2. Validate reviews
 * 3. Sentiment analysis (LLM classification)
 * 4. Repetition detection (deterministic)
 * 5. Score calculation (deterministic)
 * 6. Status + explanation
 */
export async function analyzeSellerTrust(
  sellerName: string,
  platform: Platform = Platform.AMAZON,
  reviewTexts?: string[],
): Promise<TrustAnalysis> {
  const analysisId = uuidv4();
  logger.info('Starting seller trust analysis', { analysisId, sellerName, platform });

  const seller: Seller = {
    platform,
    sellerName,
    sourceUrl: undefined,
  };

  // Use provided reviews or collect them
  let reviews: string[];
  if (reviewTexts && reviewTexts.length > 0) {
    reviews = reviewTexts;
  } else {
    reviews = await collectReviews(sellerName, platform);
  }

  // Filter out empty/trivial reviews
  const validReviews = reviews.filter((r) => r.trim().length > 10);

  // Run analysis pipeline
  const sentimentSummary = await analyzeSentiment(validReviews);
  const repetitionSummary = detectRepetitiveReviews(validReviews);
  const { trustScore, status, positiveSignals, riskSignals } = calculateTrustScore(
    sentimentSummary,
    repetitionSummary,
  );

  const analysis: TrustAnalysis = {
    analysisId,
    seller,
    trustScore,
    status,
    sentimentSummary,
    repetitionSummary,
    positiveSignals,
    riskSignals,
    methodologyVersion: METHODOLOGY_VERSION,
    analyzedAt: new Date(),
  };

  // Persist
  await TrustAnalysisModel.create(analysis);

  logger.info('Trust analysis complete', { analysisId, trustScore, status });
  return analysis;
}

/**
 * Analyze product trust via URL.
 */
export async function analyzeProductTrust(
  productUrl: string,
  platform?: Platform,
): Promise<TrustAnalysis> {
  const detectedPlatform = platform || detectPlatform(productUrl);
  const sellerName = `Seller from ${productUrl}`;

  // In production, this would scrape the product page for seller info and reviews
  const reviews = await collectReviewsFromUrl(productUrl, detectedPlatform);

  return analyzeSellerTrust(sellerName, detectedPlatform, reviews);
}

/**
 * Collect reviews for a seller via Bright Data.
 * Falls back to sample data if Bright Data is not configured.
 */
async function collectReviews(sellerName: string, _platform: Platform): Promise<string[]> {
  const apiToken = config.brightData.apiToken;
  const collectorId = config.brightData.amazonCollectorId;

  if (!apiToken || apiToken === 'your_bright_data_api_token' || !collectorId) {
    logger.warn('Bright Data not configured, using demo review data');
    return generateDemoReviews(sellerName);
  }

  try {
    const response = await fetch(
      `https://api.brightdata.com/dca/trigger?collector=${collectorId}&queue_next=1`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify([{ keyword: `${sellerName} reviews` }]),
      },
    );

    if (!response.ok) {
      logger.warn('Failed to collect reviews via Bright Data, using demo data');
      return generateDemoReviews(sellerName);
    }

    // In production, poll for results similar to price comparison
    const data = (await response.json()) as { collection_id?: string };
    logger.info('Reviews collection triggered', { collectionId: data.collection_id });

    // For MVP: use demo data while the collection runs asynchronously
    return generateDemoReviews(sellerName);
  } catch (error) {
    logger.error('Review collection failed', { error });
    return generateDemoReviews(sellerName);
  }
}

async function collectReviewsFromUrl(url: string, _platform: Platform): Promise<string[]> {
  // In production, scrape the specific product page for reviews
  logger.info('Collecting reviews from URL', { url });
  return generateDemoReviews(`Product at ${url}`);
}

/**
 * Demo reviews for when Bright Data is not configured.
 * These demonstrate the analysis pipeline with realistic review patterns.
 */
function generateDemoReviews(_context: string): string[] {
  return [
    'Great product, exactly as described. Fast shipping and well packaged.',
    'The quality is excellent. I have been using this for a month and no issues.',
    'Good value for money. Works perfectly fine for daily use.',
    'Arrived on time and the product matches the description perfectly.',
    'Not what I expected. The color was different from the listing.',
    'Product stopped working after two weeks. Very disappointed.',
    'Amazing quality! Will definitely buy from this seller again.',
    'Decent product but packaging could be better.',
    'Five stars! Best purchase I have made this year.',
    'The seller was very responsive and resolved my issue quickly.',
    'Average product. Nothing special but does the job.',
    'Had some issues initially but customer service helped resolve them.',
    'Highly recommend this seller. Authentic products at good prices.',
    'The product is okay but delivery took longer than expected.',
    'Terrible experience. Product was damaged on arrival.',
    'Love it! Exceeded my expectations in every way.',
    'Good product. Matches the description and photos accurately.',
    'Fair quality for the price point. Would consider buying again.',
    'The build quality feels premium. Very satisfied with this purchase.',
    'Had to return due to a defect. Refund process was smooth though.',
  ];
}

function detectPlatform(url: string): Platform {
  if (url.includes('amazon')) return Platform.AMAZON;
  if (url.includes('flipkart')) return Platform.FLIPKART;
  if (url.includes('myntra')) return Platform.MYNTRA;
  return Platform.AMAZON;
}

/**
 * Retrieve a trust analysis by ID.
 */
export async function getTrustAnalysisById(analysisId: string): Promise<TrustAnalysis | null> {
  const doc = await TrustAnalysisModel.findOne({ analysisId }).lean();
  if (!doc) return null;
  return doc as unknown as TrustAnalysis;
}
