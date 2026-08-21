import { Platform, Product } from '@deallens/shared-types';
import { PlatformAdapter } from '../shared/base-adapter';
import { config } from '../../config';

interface MyntraRawProduct {
  title?: string;
  name?: string;
  productName?: string;
  price?: number | string;
  discountedPrice?: number | string;
  mrp?: number | string;
  currency?: string;
  url?: string;
  link?: string;
  landingPageUrl?: string;
  image?: string;
  searchImage?: string;
  in_stock?: boolean;
  availability?: string;
  seller_name?: string;
  brand?: string;
  rating?: number;
}

export class MyntraAdapter implements PlatformAdapter {
  readonly platformName = Platform.MYNTRA;

  getCollectorId(): string {
    return config.brightData.myntraCollectorId;
  }

  getDatasetId(): string {
    return config.brightData.myntraDatasetId;
  }

  buildSearchInput(query: string): Array<{ keyword: string }> {
    return [{ keyword: query }];
  }

  mapToProducts(rawData: unknown[]): Product[] {
    return (rawData as MyntraRawProduct[])
      .filter((item) => item && (item.title || item.name || item.productName))
      .map((item) => this.mapSingleProduct(item));
  }

  private mapSingleProduct(item: MyntraRawProduct): Product {
    const price = this.extractPrice(
      item.discountedPrice || item.price || item.mrp,
    );
    const title = item.title || item.name || item.productName || '';

    return {
      canonicalName: title,
      brand: item.brand || this.extractBrand(title),
      model: this.extractModel(title),
      variant: this.extractVariant(title),
      platform: Platform.MYNTRA,
      price,
      currency: item.currency || 'INR',
      url: item.url || item.link || item.landingPageUrl || '',
      imageUrl: item.image || item.searchImage || undefined,
      availability: item.in_stock !== false,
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
    return title.split(' ')[0] || '';
  }

  private extractModel(title: string): string {
    return title.split(' ').slice(0, 4).join(' ');
  }

  private extractVariant(title: string): string {
    const sizeMatch = title.match(/\b(?:XS|S|M|L|XL|XXL|\d+\s*(?:GB|TB))\b/i);
    const colorMatch = title.match(/\(([^)]+)\)/);
    return [sizeMatch?.[0], colorMatch?.[1]].filter(Boolean).join(' ');
  }
}
