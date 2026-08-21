import mongoose, { Schema } from 'mongoose';

export interface IPlatformResult {
  platform: string;
  product: {
    canonicalName: string;
    brand: string;
    model: string;
    variant: string;
    price: number;
    currency: string;
    url: string;
    imageUrl?: string;
    availability: boolean;
    sellerName?: string;
  } | null;
  status: 'found' | 'not_found' | 'error' | 'degraded';
  errorMessage?: string;
  scrapedAt: Date;
}

export interface IComparison {
  comparisonId: string;
  searchQuery: string;
  normalizedProduct: string;
  platformResults: IPlatformResult[];
  bestOffer: {
    platform: string;
    price: number;
    url: string;
    reason: string;
  } | null;
  status: string;
  createdAt: Date;
}

const ComparisonSchema = new Schema<IComparison>(
  {
    comparisonId: { type: String, required: true, unique: true },
    searchQuery: { type: String, required: true },
    normalizedProduct: { type: String, default: '' },
    platformResults: [
      {
        platform: String,
        product: Schema.Types.Mixed,
        status: { type: String, enum: ['found', 'not_found', 'error', 'degraded'] },
        errorMessage: String,
        scrapedAt: Date,
      },
    ],
    bestOffer: Schema.Types.Mixed,
    status: { type: String, default: 'pending' },
  },
  { timestamps: true },
);

ComparisonSchema.index({ comparisonId: 1 });
ComparisonSchema.index({ createdAt: -1 });

export const ComparisonModel = mongoose.model<IComparison>('Comparison', ComparisonSchema);
