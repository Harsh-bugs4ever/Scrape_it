import { createLogger } from '@deallens/shared-utils';
import { config } from '../config';

const logger = createLogger('trust-workflow');

/**
 * Executes a trust analysis by calling the Authenticity Service.
 */
export async function executeTrustAnalysis(
  sellerName?: string,
  productUrl?: string,
  platform?: string,
): Promise<unknown> {
  try {
    if (sellerName) {
      return await analyzeSellerTrust(sellerName, platform);
    }
    if (productUrl) {
      return await analyzeProductTrust(productUrl, platform);
    }
    return null;
  } catch (error) {
    logger.error('Trust analysis workflow failed', { error });
    return null;
  }
}

async function analyzeSellerTrust(sellerName: string, platform?: string): Promise<unknown> {
  const url = `${config.services.authenticityUrl}/api/authenticity/seller`;

  logger.info('Calling authenticity service for seller', { sellerName });

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sellerName, platform: platform || 'amazon' }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    logger.error('Authenticity service error', { status: response.status, error: errorText });
    return null;
  }

  return response.json();
}

async function analyzeProductTrust(productUrl: string, platform?: string): Promise<unknown> {
  const url = `${config.services.authenticityUrl}/api/authenticity/product`;

  logger.info('Calling authenticity service for product', { productUrl });

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productUrl, platform }),
  });

  if (!response.ok) return null;
  return response.json();
}
