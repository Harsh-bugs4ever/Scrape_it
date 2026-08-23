import OpenAI from 'openai';
import { Product } from '@scrapeit/shared-types';
import { createLogger } from '@scrapeit/shared-utils';
import { config } from '../config';

const logger = createLogger('product-matching');

/**
 * Groq serves an OpenAI-compatible chat completions API, so the OpenAI SDK
 * is reused as a transport with the base URL pointed at Groq.
 */
const groq = new OpenAI({
  apiKey: config.llm.apiKey,
  baseURL: config.llm.baseUrl,
});

interface NormalizedProduct {
  canonicalName: string;
  brand: string;
  model: string;
  variant: string;
}

/**
 * Normalizes a product search query into structured components using LLM.
 * The LLM only extracts/parses — it never invents product data.
 */
export async function normalizeProductQuery(query: string): Promise<NormalizedProduct> {
  try {
    const response = await groq.chat.completions.create({
      model: config.llm.model,
      temperature: 0,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: `You are a product name parser. Extract structured product information from the user's query.
Return a JSON object with these fields:
- canonicalName: The standardized full product name
- brand: The brand/manufacturer name
- model: The model name/number
- variant: Storage, color, size, or other variant info

Only extract what is present in the query. Do not invent or assume missing information.
If a field cannot be determined, use an empty string.`,
        },
        {
          role: 'user',
          content: query,
        },
      ],
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      return { canonicalName: query, brand: '', model: '', variant: '' };
    }

    const parsed = JSON.parse(content) as NormalizedProduct;
    logger.info('Normalized product query', { query, normalized: parsed });
    return parsed;
  } catch (error) {
    logger.error('Failed to normalize product query', { query, error });
    return { canonicalName: query, brand: '', model: '', variant: '' };
  }
}

/**
 * Determines if two product listings likely represent the same product.
 * Uses LLM to compare titles intelligently (e.g., different formatting, abbreviations).
 * Returns a confidence score 0-1.
 */
export async function matchProducts(
  searchQuery: string,
  candidates: Product[],
): Promise<Product[]> {
  if (candidates.length === 0) return [];

  try {
    const candidateTitles = candidates.map((c, i) => `${i}: "${c.canonicalName}"`).join('\n');

    const response = await groq.chat.completions.create({
      model: config.llm.model,
      temperature: 0,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: `You are a product matching expert. Given a search query and a list of product candidates, determine which candidates are the same or closest matching product.

Consider:
- Different title formats for the same product (e.g., "iPhone 17 Pro 256GB" vs "Apple iPhone 17 Pro - 256 GB (Silver)")
- Brand names may appear differently
- Storage/size variants must match
- Model numbers must match

Return a JSON object:
{
  "matchingIndices": [0, 2, ...],
  "bestMatchIndex": 0,
  "confidence": "high" | "medium" | "low"
}

Only include indices of products that genuinely match the search query.
If none match well, return an empty matchingIndices array.
Do NOT invent or fabricate product details.`,
        },
        {
          role: 'user',
          content: `Search query: "${searchQuery}"\n\nCandidates:\n${candidateTitles}`,
        },
      ],
    });

    const content = response.choices[0]?.message?.content;
    if (!content) return candidates.slice(0, 1);

    const result = JSON.parse(content) as {
      matchingIndices: number[];
      bestMatchIndex: number;
      confidence: string;
    };

    logger.info('Product matching result', {
      query: searchQuery,
      totalCandidates: candidates.length,
      matchedCount: result.matchingIndices.length,
      confidence: result.confidence,
    });

    if (result.matchingIndices.length > 0) {
      return result.matchingIndices
        .filter((i) => i >= 0 && i < candidates.length)
        .map((i) => candidates[i]);
    }

    // Fallback: return the best match if available
    if (result.bestMatchIndex >= 0 && result.bestMatchIndex < candidates.length) {
      return [candidates[result.bestMatchIndex]];
    }

    return [];
  } catch (error) {
    logger.error('Product matching failed, returning first candidate', { error });
    return candidates.slice(0, 1);
  }
}
