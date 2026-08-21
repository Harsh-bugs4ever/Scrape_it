import { Platform } from './enums';

export interface Product {
  canonicalName: string;
  brand: string;
  model: string;
  variant: string;
  platform: Platform;
  price: number;
  currency: string;
  url: string;
  imageUrl?: string;
  availability: boolean;
  sellerName?: string;
  scrapedAt: Date;
}

export interface PlatformResult {
  platform: Platform;
  product: Product | null;
  status: 'found' | 'not_found' | 'error' | 'degraded';
  errorMessage?: string;
  scrapedAt: Date;
}

export interface BestOffer {
  platform: Platform;
  product: Product;
  reason: string;
}

export interface ProductComparison {
  comparisonId: string;
  searchQuery: string;
  normalizedProduct: string;
  platformResults: PlatformResult[];
  bestOffer: BestOffer | null;
  status: string;
  createdAt: Date;
}
