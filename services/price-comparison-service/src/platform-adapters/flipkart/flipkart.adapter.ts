import { Platform, Product } from '@scrapeit/shared-types';
import { PlatformAdapter } from '../shared/base-adapter';
import { config } from '../../config';

interface FlipkartRawProduct {
  title?: string;
  name?: string;
  product_name?: string;
  price?: number | string;
  final_price?: number | string;
  selling_price?: number | string;
  currency?: string;
  url?: string;
  link?: string;
  product_url?: string;
  image?: string;
  image_url?: string;
  in_stock?: boolean;
  availability?: string;
  seller_name?: string;
  brand?: string;
  rating?: number;
}

export class FlipkartAdapter implements PlatformAdapter {
  readonly platformName = Platform.FLIPKART;

  buildSearchUrl(query: string): string {
    return `https://www.flipkart.com/search?q=${encodeURIComponent(query)}`;
  }

  getCountry(): string {
    return 'in';
  }

  getCurrency(): string {
    return 'INR';
  }

  /**
   * Flipkart is currently gated behind Bright Data's KYC policy for
   * residential access, so this never runs today — the fetch throws first.
   * It is kept ready so enabling the platform is a one-line change once
   * verification clears.
   */
  parseSearchHtml(html: string): Product[] {
    const products: Product[] = [];
    const blocks = html.split(/<a[^>]+href="\/(?=[^"]*\/p\/)/).slice(1);

    for (const raw of blocks) {
      const block = raw.slice(0, 8000);
      const path = block.match(/^([^"]+)"/)?.[1];
      const title = block.match(/title="([^"]{10,300})"/)?.[1];
      const priceText = block.match(/₹([\d,]{3,})/)?.[1];
      if (!path || !title || !priceText) continue;

      const price = parseInt(priceText.replace(/,/g, ''), 10);
      if (!Number.isFinite(price) || price <= 0) continue;

      products.push({
        canonicalName: title,
        brand: title.split(' ')[0] ?? '',
        model: '',
        variant: '',
        platform: Platform.FLIPKART,
        price,
        currency: 'INR',
        url: `https://www.flipkart.com/${path}`,
        imageUrl: block.match(/src="(https:\/\/rukminim[^"]+)"/)?.[1],
        availability: !/Sold Out|Out of Stock/i.test(block),
        scrapedAt: new Date(),
      });
    }

    return products;
  }

  getCollectorId(): string {
    return config.brightData.flipkartCollectorId;
  }

  getDatasetId(): string {
    return config.brightData.flipkartDatasetId;
  }

  /**
   * The Flipkart search dataset (gd_mj85tmhylhmbazp6h) discovers by search
   * URL rather than by keyword, so the product name is encoded into a real
   * Flipkart search query string.
   */
  buildSearchInput(query: string): Array<Record<string, unknown>> {
    return [{ url: `https://www.flipkart.com/search?q=${encodeURIComponent(query)}` }];
  }

  mapToProducts(rawData: unknown[]): Product[] {
    return (rawData as FlipkartRawProduct[])
      .filter((item) => item && (item.title || item.name || item.product_name))
      .map((item) => this.mapSingleProduct(item));
  }

  private mapSingleProduct(item: FlipkartRawProduct): Product {
    const price = this.extractPrice(
      item.final_price || item.selling_price || item.price,
    );
    const title = item.title || item.name || item.product_name || '';

    return {
      canonicalName: title,
      brand: item.brand || this.extractBrand(title),
      model: this.extractModel(title),
      variant: this.extractVariant(title),
      platform: Platform.FLIPKART,
      price,
      currency: item.currency || 'INR',
      url: item.url || item.link || item.product_url || '',
      imageUrl: item.image || item.image_url || undefined,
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
