import { v4 as uuidv4 } from 'uuid';
import { AgentIntent } from '@scrapeit/shared-types';
import { createLogger } from '@scrapeit/shared-utils';
import { classifyIntent } from './intent-classifier';
import { executePriceComparison } from '../workflows/comparison-workflow';
import { executeTrustAnalysis } from '../workflows/trust-workflow';

const logger = createLogger('agent');

export interface AgentResult {
  queryId: string;
  intent: AgentIntent;
  status: string;
  result: unknown;
  message?: string;
}

/**
 * Core AI agent: receives a user query, classifies intent,
 * selects the appropriate workflow, and orchestrates execution.
 *
 * The agent decides:
 * - How to interpret the user's request
 * - Which service should handle it
 * - What parameters to pass
 *
 * The agent does NOT:
 * - Invent prices, reviews, or seller data
 * - Generate trust scores
 * - Fabricate product information
 */
export async function processAgentQuery(query: string): Promise<AgentResult> {
  const queryId = uuidv4();
  logger.info('Processing agent query', { queryId, query: query.substring(0, 200) });

  // Step 1: Classify intent
  const classified = await classifyIntent(query);

  // Step 2: Route to appropriate workflow
  switch (classified.intent) {
    case AgentIntent.PRICE_COMPARISON: {
      const productQuery = classified.productQuery || query;
      const result = await executePriceComparison(productQuery);
      return {
        queryId,
        intent: AgentIntent.PRICE_COMPARISON,
        status: result ? 'completed' : 'failed',
        result,
        message: result
          ? `Found price comparison results for "${productQuery}"`
          : `Could not find results for "${productQuery}"`,
      };
    }

    case AgentIntent.SELLER_TRUST: {
      const sellerName = classified.sellerName || query;
      const result = await executeTrustAnalysis(
        sellerName,
        undefined,
        classified.platform || undefined,
      );
      return {
        queryId,
        intent: AgentIntent.SELLER_TRUST,
        status: result ? 'completed' : 'failed',
        result,
        message: result
          ? `Trust analysis completed for seller "${sellerName}"`
          : `Could not analyze seller "${sellerName}"`,
      };
    }

    case AgentIntent.PRODUCT_TRUST: {
      const productUrl = classified.productUrl || '';
      const result = await executeTrustAnalysis(
        undefined,
        productUrl,
        classified.platform || undefined,
      );
      return {
        queryId,
        intent: AgentIntent.PRODUCT_TRUST,
        status: result ? 'completed' : 'failed',
        result,
      };
    }

    default:
      return {
        queryId,
        intent: AgentIntent.UNKNOWN,
        status: 'failed',
        result: null,
        message:
          'I can help you compare product prices across platforms or analyze seller trustworthiness. Please try a query like "Compare prices for iPhone 17 Pro 256GB" or "Is seller XYZ trustworthy?"',
      };
  }
}
