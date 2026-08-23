import { Platform, Product } from '@scrapeit/shared-types';
import { PlatformAdapter } from '../shared/base-adapter';

/**
 * Walmart renders its search results from a Next.js payload embedded in the
 * page as `__NEXT_DATA__`. Reading that JSON is far more stable than scraping
 * Walmart's markup, whose class names are build-hashed and change frequently.
 */
export class WalmartAdapter implements PlatformAdapter {
  readonly platformName = Platform.WALMART_US;

  buildSearchUrl(query: string): string {
    return `https://www.walmart.com/search?q=${encodeURIComponent(query)}`;
  }

  getCountry(): string {
    return 'us';
  }

  getCurrency(): string {
    return 'USD';
  }

  parseSearchHtml(html: string): Product[] {
    const payload = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
    if (!payload) return [];

    let data: unknown;
    try {
      data = JSON.parse(payload[1]);
    } catch {
      return [];
    }

    const nodes = collectProductNodes(data);
    const products: Product[] = [];

    for (const node of nodes) {
      const name = typeof node.name === 'string' ? node.name : undefined;
      const itemId = typeof node.usItemId === 'string' ? node.usItemId : undefined;
      if (!name || !itemId) continue;

      // Walmart exposes price as a display string ("$398.99"), not a number.
      const priceInfo = node.priceInfo as Record<string, unknown> | undefined;
      const display =
        (priceInfo?.linePrice as string) ||
        (priceInfo?.itemPrice as string) ||
        (priceInfo?.linePriceDisplay as string);
      if (!display) continue;

      const price = parseFloat(String(display).replace(/[^\d.]/g, ''));
      if (!Number.isFinite(price) || price <= 0) continue;

      const canonical = typeof node.canonicalUrl === 'string' ? node.canonicalUrl : `/ip/${itemId}`;
      const imageInfo = node.imageInfo as Record<string, unknown> | undefined;

      products.push({
        canonicalName: name,
        brand: typeof node.brand === 'string' ? node.brand : name.split(' ')[0] ?? '',
        model: '',
        variant: '',
        platform: Platform.WALMART_US,
        price,
        currency: 'USD',
        url: canonical.startsWith('http') ? canonical : `https://www.walmart.com${canonical}`,
        imageUrl: (imageInfo?.thumbnailUrl as string) || undefined,
        availability: node.availabilityStatusV2 !== 'OUT_OF_STOCK',
        scrapedAt: new Date(),
      });
    }

    return products;
  }

  /* Datasets API is unused for this platform. */
  getCollectorId(): string {
    return '';
  }
  getDatasetId(): string {
    return '';
  }
  buildSearchInput(): Array<Record<string, unknown>> {
    return [];
  }
  mapToProducts(): Product[] {
    return [];
  }
}

/**
 * The product list is nested at an unstable depth inside the Next payload, so
 * we walk the whole tree and keep any node carrying both an item id and a name.
 */
function collectProductNodes(root: unknown): Array<Record<string, unknown>> {
  const out: Array<Record<string, unknown>> = [];
  const stack: Array<{ node: unknown; depth: number }> = [{ node: root, depth: 0 }];

  while (stack.length) {
    const { node, depth } = stack.pop()!;
    if (depth > 16 || node === null || typeof node !== 'object') continue;

    if (Array.isArray(node)) {
      for (const child of node) stack.push({ node: child, depth: depth + 1 });
      continue;
    }

    const record = node as Record<string, unknown>;
    if ('usItemId' in record && 'name' in record && 'priceInfo' in record) out.push(record);
    for (const value of Object.values(record)) stack.push({ node: value, depth: depth + 1 });
  }

  return out;
}
