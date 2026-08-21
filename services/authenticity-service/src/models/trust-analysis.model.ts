import mongoose, { Schema } from 'mongoose';

export interface ITrustAnalysis {
  analysisId: string;
  seller: {
    platform: string;
    sellerName: string;
    sellerIdentifier?: string;
    sourceUrl?: string;
  };
  trustScore: number;
  status: string;
  sentimentSummary: {
    positiveCount: number;
    negativeCount: number;
    neutralCount: number;
    totalCount: number;
    positiveRatio: number;
    negativeRatio: number;
  };
  repetitionSummary: {
    totalPairsAnalyzed: number;
    repetitivePairsFound: number;
    repetitionRate: number;
    level: string;
  };
  positiveSignals: string[];
  riskSignals: string[];
  methodologyVersion: string;
  analyzedAt: Date;
}

const TrustAnalysisSchema = new Schema<ITrustAnalysis>(
  {
    analysisId: { type: String, required: true, unique: true },
    seller: {
      platform: String,
      sellerName: String,
      sellerIdentifier: String,
      sourceUrl: String,
    },
    trustScore: { type: Number, required: true },
    status: { type: String, required: true },
    sentimentSummary: {
      positiveCount: Number,
      negativeCount: Number,
      neutralCount: Number,
      totalCount: Number,
      positiveRatio: Number,
      negativeRatio: Number,
    },
    repetitionSummary: {
      totalPairsAnalyzed: Number,
      repetitivePairsFound: Number,
      repetitionRate: Number,
      level: String,
    },
    positiveSignals: [String],
    riskSignals: [String],
    methodologyVersion: String,
    analyzedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

TrustAnalysisSchema.index({ analysisId: 1 });
TrustAnalysisSchema.index({ 'seller.sellerName': 1 });

export const TrustAnalysisModel = mongoose.model<ITrustAnalysis>(
  'TrustAnalysis',
  TrustAnalysisSchema,
);
