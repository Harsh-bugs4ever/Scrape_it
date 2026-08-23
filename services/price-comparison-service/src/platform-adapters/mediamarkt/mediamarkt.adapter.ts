import { Platform, Product } from '@scrapeit/shared-types';
import { PlatformAdapter } from '../shared/base-adapter';

/**
 * MediaMarkt publishes schema.org JSON-LD for its result set — the most stable
 * source available on any of the non-Amazon retailers, since it is a published
 * contract for search engines rather than internal markup.
 */
export class MediaMarktAdapter implements PlatformAdapter {
  readonly platformName = Platform.MEDIAMARKT_DE;

  buildSearchUrl(query: string): string {
    return `https://www.mediamarkt.de/de/search.html?query=${encodeURIComponent(query)}`;
  }

  getCountry(): string {
    return 'de';
  }

  getCurrency(): string {
    return 'EUR';
  }

  parseSearchHtml(html: string): Product[] {
    const products: Product[] = [];
    const seen = new Set<string>();

    const scripts = html.matchAll(
      /<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g,
    );

    for (const script of scripts) {
      let data: unknown;
      try {
        data = JSON.parse(script[1].trim());
      } catch {
        continue;
      }

      for (const node of collectProducts(data)) {
        const name = typeof node.name === 'string' ? node.name : undefined;
        if (!name) continue;

        let offers = node.offers as Record<string, unknown> | Array<Record<string, unknown>> | undefined;
        if (Array.isArray(offers)) offers = offers[0];
        const price = Number((offers as Record<string, unknown>)?.price);
        if (!Number.isFinite(price) || price <= 0) continue;

        const url =
          (typeof node.url === 'string' && node.url) ||
          (typeof (offers as Record<string, unknown>)?.url === 'string'
            ? ((offers as Record<string, unknown>).url as string)
            : '');

        if (url && seen.has(url)) continue;
        if (url) seen.add(url);

        const image = node.image;
        products.push({
          canonicalName: name,
          brand: typeof node.brand === 'string' ? node.brand : name.split(' ')[0] ?? '',
          model: '',
          variant: '',
          platform: Platform.MEDIAMARKT_DE,
          price,
          currency:
            typeof (offers as Record<string, unknown>)?.priceCurrency === 'string'
              ? ((offers as Record<string, unknown>).priceCurrency as string)
              : 'EUR',
          url: url || this.buildSearchUrl(name),
          imageUrl: typeof image === 'string' ? image : Array.isArray(image) ? image[0] : undefined,
          availability: !/OutOfStock/i.test(
            String((offers as Record<string, unknown>)?.availability ?? ''),
          ),
          scrapedAt: new Date(),
        });
      }
    }

    return products;
  }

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

function collectProducts(root: unknown): Array<Record<string, unknown>> {
  const out: Array<Record<string, unknown>> = [];
  const stack: unknown[] = [root];

  while (stack.length) {
    const node = stack.pop();
    if (node === null || typeof node !== 'object') continue;

    if (Array.isArray(node)) {
      stack.push(...node);
      continue;
    }

    const record = node as Record<string, unknown>;
    if (record['@type'] === 'Product') out.push(record);
    stack.push(...Object.values(record));
  }

  return out;
}
