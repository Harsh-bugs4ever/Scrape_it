import { Platform, AgentIntent } from './enums';
import { PlatformResult, BestOffer } from './product';
import { Seller } from './seller';

// ---- Price Comparison API ----

export interface ComparisonSearchRequest {
  query: string;
  platforms?: Platform[];
}

export interface ComparisonSearchResponse {
  comparisonId: string;
  status: string;
  searchQuery: string;
  normalizedProduct: string;
  platformResults: PlatformResult[];
  bestOffer: BestOffer | null;
  createdAt: Date;
}

// ---- Authenticity API ----

export interface SellerTrustRequest {
  sellerName: string;
  platform?: Platform;
}

export interface ProductTrustRequest {
  productUrl: string;
  platform?: Platform;
}

export interface TrustAnalysisResponse {
  analysisId: string;
  seller: Seller;
  trustScore: number;
  status: string;
  positiveSignals: string[];
  riskSignals: string[];
  sentimentSummary: {
    positiveRatio: number;
    negativeRatio: number;
    totalReviews: number;
  };
  repetitionAnalysis: {
    repetitionRate: number;
    level: string;
  };
  methodologyVersion: string;
  analyzedAt: Date;
}

// ---- Agent API ----

export interface AgentQueryRequest {
  query: string;
  context?: Record<string, unknown>;
}

export interface AgentQueryResponse {
  queryId: string;
  intent: AgentIntent;
  status: string;
  result: ComparisonSearchResponse | TrustAnalysisResponse | null;
  message?: string;
}

// ---- Scraper Activity API ----

export interface ScraperActivityResponse {
  activities: Array<{
    platform: string;
    collectorId: string;
    status: string;
    lastRunAt: Date;
    failureCount: number;
    validationErrors: string[];
  }>;
}

// ---- Common ----

export interface ApiError {
  error: string;
  message: string;
  statusCode: number;
  details?: unknown;
}
