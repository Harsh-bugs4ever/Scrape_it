import { AgentIntent } from '@deallens/shared-types';
import { callLLM } from '../providers/llm.provider';
import { createLogger } from '@deallens/shared-utils';

const logger = createLogger('intent-classifier');

const SYSTEM_PROMPT = `You are an intent classifier for DealLens, a product intelligence platform.

Classify the user's query into one of these intents:
- "price_comparison": User wants to compare prices of a product across platforms
- "seller_trust": User wants to check if a seller is trustworthy
- "product_trust": User wants to analyze the authenticity of a specific product listing
- "unknown": Query doesn't match any supported intent

Also extract key parameters from the query.

Return JSON:
{
  "intent": "price_comparison" | "seller_trust" | "product_trust" | "unknown",
  "productQuery": "extracted product name if applicable",
  "sellerName": "extracted seller name if applicable",
  "productUrl": "extracted URL if applicable",
  "platform": "amazon" | "flipkart" | "myntra" | null,
  "reasoning": "brief explanation of classification"
}

Do NOT invent information. Only extract what the user explicitly mentions.`;

export interface ClassifiedIntent {
  intent: AgentIntent;
  productQuery?: string;
  sellerName?: string;
  productUrl?: string;
  platform?: string;
  reasoning: string;
}

export async function classifyIntent(query: string): Promise<ClassifiedIntent> {
  try {
    const response = await callLLM(SYSTEM_PROMPT, query, true);
    const parsed = JSON.parse(response.content) as ClassifiedIntent;

    // Map string to enum
    const intentMap: Record<string, AgentIntent> = {
      price_comparison: AgentIntent.PRICE_COMPARISON,
      seller_trust: AgentIntent.SELLER_TRUST,
      product_trust: AgentIntent.PRODUCT_TRUST,
      unknown: AgentIntent.UNKNOWN,
    };

    parsed.intent = intentMap[parsed.intent as unknown as string] || AgentIntent.UNKNOWN;

    logger.info('Intent classified', {
      query: query.substring(0, 100),
      intent: parsed.intent,
      reasoning: parsed.reasoning,
    });

    return parsed;
  } catch (error) {
    logger.error('Intent classification failed', { error });
    return {
      intent: AgentIntent.UNKNOWN,
      reasoning: 'Classification failed, defaulting to unknown',
    };
  }
}
