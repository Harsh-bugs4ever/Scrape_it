import { Platform, TrustStatus } from './enums';

export interface Seller {
  platform: Platform;
  sellerName: string;
  sellerIdentifier?: string;
  sourceUrl?: string;
}

export interface Review {
  platform: Platform;
  sellerRef?: string;
  rating?: number;
  reviewText: string;
  reviewDate?: Date;
  sourceUrl?: string;
}

export interface SentimentSummary {
  positiveCount: number;
  negativeCount: number;
  neutralCount: number;
  totalCount: number;
  positiveRatio: number;
  negativeRatio: number;
}

export interface RepetitionSummary {
  totalPairsAnalyzed: number;
  repetitivePairsFound: number;
  repetitionRate: number;
  level: 'low' | 'moderate' | 'high';
}

export interface TrustAnalysis {
  analysisId: string;
  seller: Seller;
  trustScore: number;
  status: TrustStatus;
  sentimentSummary: SentimentSummary;
  repetitionSummary: RepetitionSummary;
  positiveSignals: string[];
  riskSignals: string[];
  methodologyVersion: string;
  analyzedAt: Date;
}
