import { Platform, Product } from '@deallens/shared-types';
import { PlatformAdapter } from '../shared/base-adapter';
import { config } from '../../config';

interface AmazonRawProduct {
  title?: string;
  name?: string;
  price?: number | string;
  final_price?: number | string;
  initial_price?: number | string;
  currency?: string;
  url?: string;
  link?: string;
  asin?: string;
  image?: string;
  images?: string[];
  in_stock?: boolean;
  availability?: string;
  seller_name?: string;
  brand?: string;
  rating?: number;
}

export class AmazonAdapter implements PlatformAdapter {
  readonly platformName = Platform.AMAZON;

  getCollectorId(): string {
    return config.brightData.amazonCollectorId;
  }

  getDatasetId(): string {
    return config.brightData.amazonDatasetId;
  }

  buildSearchInput(query: string): Array<{ keyword: string }> {
    return [{ keyword: query }];
  }

  mapToProducts(rawData: unknown[]): Product[] {
    return (rawData as AmazonRawProduct[])
      .filter((item) => item && (item.title || item.name))
      .map((item) => this.mapSingleProduct(item));
  }

  private mapSingleProduct(item: AmazonRawProduct): Product {
    const price = this.extractPrice(item.final_price || item.price || item.initial_price);
    const title = item.title || item.name || '';

    return {
      canonicalName: title,
      brand: item.brand || this.extractBrand(title),
      model: this.extractModel(title),
      variant: this.extractVariant(title),
      platform: Platform.AMAZON,
      price,
      currency: item.currency || 'INR',
      url: item.url || item.link || '',
      imageUrl: item.image || (item.images && item.images[0]) || undefined,
      availability: item.in_stock !== false && item.availability !== 'Out of Stock',
      sellerName: item.seller_name,
      scrapedAt: new Date(),
    };
  }

  private extractPrice(raw: number | string | undefined): number {
    if (typeof raw === 'number') return raw;
    if (typeof raw === 'string') {
      const cleaned = raw.replace(/[₹$,\s]/g, '');
      const parsed = parseFloat(cleaned);
      return isNaN(parsed) ? 0 : parsed;
    }
    return 0;
  }

  private extractBrand(title: string): string {
    const words = title.split(' ');
    return words[0] || '';
  }

  private extractModel(title: string): string {
    // Best-effort extraction; product matching service handles normalization
    const match = title.match(/(?:iPhone|Galaxy|Pixel|OnePlus|Redmi)\s*[\w\s+]*/i);
    return match ? match[0].trim() : title.split(' ').slice(0, 4).join(' ');
  }

  private extractVariant(title: string): string {
    const storageMatch = title.match(/\d+\s*(?:GB|TB)/i);
    const colorMatch = title.match(/\(([^)]+)\)/);
    const parts = [storageMatch?.[0], colorMatch?.[1]].filter(Boolean);
    return parts.join(' ');
  }
}
