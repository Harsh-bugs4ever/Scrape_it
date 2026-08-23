import { TrustStatus, SentimentSummary, RepetitionSummary } from '@scrapeit/shared-types';
import { createLogger } from '@scrapeit/shared-utils';

const logger = createLogger('trust-score-calculator');

/** Current methodology version — stored with every analysis */
export const METHODOLOGY_VERSION = '1.0.0';

interface TrustScoreResult {
  trustScore: number;
  status: TrustStatus;
  positiveSignals: string[];
  riskSignals: string[];
}

/**
 * Deterministic trust score calculator.
 *
 * Formula:
 *   sentimentScore = positiveRatio × 60  (max 60 points)
 *   authenticityScore = (1 - repetitionRate) × 40  (max 40 points)
 *   totalScore = round(sentimentScore + authenticityScore)
 *
 * Status classification:
 *   ≥ 75: "appears_trustworthy"
 *   50–74: "mixed_trust_signals"
 *   25–49: "potentially_suspicious"
 *   < 25: "insufficient_evidence"
 *
 * The LLM does NOT influence this score.
 */
export function calculateTrustScore(
  sentiment: SentimentSummary,
  repetition: RepetitionSummary,
): TrustScoreResult {
  // Deterministic score calculation
  const sentimentScore = sentiment.positiveRatio * 60;
  const authenticityScore = (1 - repetition.repetitionRate) * 40;
  const totalScore = Math.round(sentimentScore + authenticityScore);
  const clampedScore = Math.max(0, Math.min(100, totalScore));

  // Status classification
  let status: TrustStatus;
  if (sentiment.totalCount < 3) {
    status = TrustStatus.INSUFFICIENT_EVIDENCE;
  } else if (clampedScore >= 75) {
    status = TrustStatus.APPEARS_TRUSTWORTHY;
  } else if (clampedScore >= 50) {
    status = TrustStatus.MIXED_TRUST_SIGNALS;
  } else if (clampedScore >= 25) {
    status = TrustStatus.POTENTIALLY_SUSPICIOUS;
  } else {
    status = TrustStatus.INSUFFICIENT_EVIDENCE;
  }

  // Generate signals deterministically
  const positiveSignals = generatePositiveSignals(sentiment, repetition);
  const riskSignals = generateRiskSignals(sentiment, repetition);

  logger.info('Trust score calculated', {
    sentimentScore: sentimentScore.toFixed(1),
    authenticityScore: authenticityScore.toFixed(1),
    totalScore: clampedScore,
    status,
  });

  return {
    trustScore: clampedScore,
    status,
    positiveSignals,
    riskSignals,
  };
}

function generatePositiveSignals(
  sentiment: SentimentSummary,
  repetition: RepetitionSummary,
): string[] {
  const signals: string[] = [];

  if (sentiment.positiveRatio >= 0.7) {
    signals.push('Majority of analyzed reviews show positive sentiment');
  } else if (sentiment.positiveRatio >= 0.5) {
    signals.push('More than half of analyzed reviews show positive sentiment');
  }

  if (repetition.level === 'low') {
    signals.push('Reviews appear varied and non-repetitive');
  }

  if (sentiment.totalCount >= 20) {
    signals.push('Sufficient review volume for meaningful analysis');
  }

  return signals;
}

function generateRiskSignals(
  sentiment: SentimentSummary,
  repetition: RepetitionSummary,
): string[] {
  const signals: string[] = [];

  if (sentiment.negativeRatio >= 0.3) {
    signals.push('Significant proportion of negative reviews identified');
  } else if (sentiment.negativeRatio >= 0.15) {
    signals.push('Some negative reviews identified');
  }

  if (repetition.level === 'high') {
    signals.push('High level of repetitive review patterns detected');
  } else if (repetition.level === 'moderate') {
    signals.push('Some repetitive review patterns detected');
  }

  if (sentiment.totalCount < 10) {
    signals.push('Limited review volume may reduce analysis accuracy');
  }

  return signals;
}
