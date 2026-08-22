import OpenAI from 'openai';
import { SentimentSummary } from '@deallens/shared-types';
import { createLogger } from '@deallens/shared-utils';
import { config } from '../../config';

const logger = createLogger('sentiment-analyzer');

/**
 * Groq serves an OpenAI-compatible chat completions API, so the OpenAI SDK
 * is reused as a transport with the base URL pointed at Groq.
 */
const groq = new OpenAI({
  apiKey: config.llm.apiKey,
  baseURL: config.llm.baseUrl,
});

interface SentimentClassification {
  sentiment: 'positive' | 'negative' | 'neutral';
}

/**
 * Analyzes sentiment of reviews using LLM classification.
 * The LLM classifies each review — it does NOT generate scores.
 * The numerical sentiment ratio is calculated deterministically from classifications.
 */
export async function analyzeSentiment(reviews: string[]): Promise<SentimentSummary> {
  if (reviews.length === 0) {
    return {
      positiveCount: 0,
      negativeCount: 0,
      neutralCount: 0,
      totalCount: 0,
      positiveRatio: 0,
      negativeRatio: 0,
    };
  }

  // Process reviews in batches to stay within token limits
  const batchSize = 20;
  let positiveCount = 0;
  let negativeCount = 0;
  let neutralCount = 0;

  for (let i = 0; i < reviews.length; i += batchSize) {
    const batch = reviews.slice(i, i + batchSize);
    const classifications = await classifyBatch(batch);

    for (const c of classifications) {
      if (c.sentiment === 'positive') positiveCount++;
      else if (c.sentiment === 'negative') negativeCount++;
      else neutralCount++;
    }
  }

  const totalCount = reviews.length;

  const summary: SentimentSummary = {
    positiveCount,
    negativeCount,
    neutralCount,
    totalCount,
    positiveRatio: totalCount > 0 ? positiveCount / totalCount : 0,
    negativeRatio: totalCount > 0 ? negativeCount / totalCount : 0,
  };

  logger.info('Sentiment analysis complete', {
    totalReviews: totalCount,
    positive: positiveCount,
    negative: negativeCount,
    neutral: neutralCount,
  });

  return summary;
}

async function classifyBatch(reviews: string[]): Promise<SentimentClassification[]> {
  try {
    const reviewList = reviews.map((r, i) => `${i}: "${r.substring(0, 500)}"`).join('\n');

    const response = await groq.chat.completions.create({
      model: config.llm.model,
      temperature: 0,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: `You are a review sentiment classifier. For each review, classify the sentiment as "positive", "negative", or "neutral".

Return a JSON object with:
{
  "classifications": [
    { "index": 0, "sentiment": "positive" },
    { "index": 1, "sentiment": "negative" },
    ...
  ]
}

Classify based solely on the review content. Do not invent or modify review text.`,
        },
        {
          role: 'user',
          content: `Classify the sentiment of these reviews:\n\n${reviewList}`,
        },
      ],
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      return reviews.map(() => ({ sentiment: 'neutral' as const }));
    }

    const parsed = JSON.parse(content) as {
      classifications: Array<{ index: number; sentiment: 'positive' | 'negative' | 'neutral' }>;
    };

    return parsed.classifications.map((c) => ({ sentiment: c.sentiment }));
  } catch (error) {
    logger.error('Sentiment batch classification failed', { error });
    return reviews.map(() => ({ sentiment: 'neutral' as const }));
  }
}
