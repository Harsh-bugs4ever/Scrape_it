import { createLogger } from '@scrapeit/shared-utils';
import { config } from '../config';

const logger = createLogger('comparison-workflow');

/**
 * Executes a price comparison by calling the Price Comparison Service.
 */
export async function executePriceComparison(query: string): Promise<unknown> {
  try {
    const url = `${config.services.priceComparisonUrl}/api/comparison/search`;

    logger.info('Calling price comparison service', { query });

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      logger.error('Price comparison service error', { status: response.status, error: errorText });
      return null;
    }

    const data = (await response.json()) as { comparisonId?: string };
    logger.info('Price comparison completed', { comparisonId: data.comparisonId });
    return data;
  } catch (error) {
    logger.error('Price comparison workflow failed', { error });
    return null;
  }
}
