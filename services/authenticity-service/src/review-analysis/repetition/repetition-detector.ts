import { RepetitionSummary } from '@deallens/shared-types';
import { createLogger } from '@deallens/shared-utils';

const logger = createLogger('repetition-detector');

/**
 * Fully deterministic repetition/fake-looking review detector.
 * Uses Jaccard similarity on word n-grams to identify
 * suspiciously similar reviews.
 *
 * No LLM is used here — this is pure algorithmic analysis.
 */
export function detectRepetitiveReviews(reviews: string[]): RepetitionSummary {
  if (reviews.length < 2) {
    return {
      totalPairsAnalyzed: 0,
      repetitivePairsFound: 0,
      repetitionRate: 0,
      level: 'low',
    };
  }

  const tokenizedReviews = reviews.map((r) => tokenize(r));
  let totalPairs = 0;
  let repetitivePairs = 0;

  // Pairwise comparison (cap at 100 pairs for performance)
  const maxReviews = Math.min(reviews.length, 50);

  for (let i = 0; i < maxReviews; i++) {
    for (let j = i + 1; j < maxReviews; j++) {
      totalPairs++;
      const similarity = jaccardSimilarity(tokenizedReviews[i], tokenizedReviews[j]);
      if (similarity > 0.7) {
        repetitivePairs++;
      }
    }
  }

  const repetitionRate = totalPairs > 0 ? repetitivePairs / totalPairs : 0;

  let level: 'low' | 'moderate' | 'high';
  if (repetitionRate < 0.1) level = 'low';
  else if (repetitionRate < 0.3) level = 'moderate';
  else level = 'high';

  logger.info('Repetition analysis complete', {
    totalPairs,
    repetitivePairs,
    repetitionRate: repetitionRate.toFixed(3),
    level,
  });

  return {
    totalPairsAnalyzed: totalPairs,
    repetitivePairsFound: repetitivePairs,
    repetitionRate,
    level,
  };
}

/**
 * Tokenize text into a set of word bigrams for comparison.
 * Lowercases and removes punctuation.
 */
function tokenize(text: string): Set<string> {
  const words = text
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter((w) => w.length > 2);

  const bigrams = new Set<string>();
  for (let i = 0; i < words.length - 1; i++) {
    bigrams.add(`${words[i]} ${words[i + 1]}`);
  }
  return bigrams;
}

/**
 * Jaccard similarity: |A ∩ B| / |A ∪ B|
 * Returns a value between 0 (completely different) and 1 (identical).
 */
function jaccardSimilarity(setA: Set<string>, setB: Set<string>): number {
  if (setA.size === 0 && setB.size === 0) return 0;

  let intersectionSize = 0;
  for (const item of setA) {
    if (setB.has(item)) intersectionSize++;
  }

  const unionSize = setA.size + setB.size - intersectionSize;
  return unionSize > 0 ? intersectionSize / unionSize : 0;
}
