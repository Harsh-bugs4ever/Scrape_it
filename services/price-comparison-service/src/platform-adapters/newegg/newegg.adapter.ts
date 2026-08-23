import { Platform, Product } from '@scrapeit/shared-types';
import { PlatformAdapter } from '../shared/base-adapter';

/**
 * Newegg ships its result set as a `__initialState__` JavaScript object.
 * Reading that is stable; Newegg's DOM classes are not.
 */
export class NeweggAdapter implements PlatformAdapter {
  readonly platformName = Platform.NEWEGG_US;

  buildSearchUrl(query: string): string {
    return `https://www.newegg.com/p/pl?d=${encodeURIComponent(query)}`;
  }

  getCountry(): string {
    return 'us';
  }

  getCurrency(): string {
    return 'USD';
  }

  parseSearchHtml(html: string): Product[] {
    /* Match the assignment specifically. The identifier also appears inside
       inline scripts that merely *read* it (`__initialState__?.Products?…`),
       and anchoring on the first occurrence locks onto the wrong object. */
    const assignment = html.match(/__initialState__\s*=\s*\{/);
    if (!assignment || assignment.index === undefined) return [];

    const braceStart = html.indexOf('{', assignment.index);
    const raw = extractBalancedJson(html, braceStart);
    if (!raw) return [];

    let data: unknown;
    try {
      data = JSON.parse(raw);
    } catch {
      return [];
    }

    const nodes = collectProductNodes(data);
    const products: Product[] = [];

    for (const node of nodes) {
      const description = node.Description as Record<string, unknown> | undefined;
      const title = typeof description?.Title === 'string' ? description.Title : undefined;
      const price = Number(node.FinalPrice);
      if (!title || !Number.isFinite(price) || price <= 0) continue;

      const itemNumber =
        (typeof node.ItemNumber === 'string' && node.ItemNumber) ||
        (typeof node.Item === 'string' && node.Item) ||
        '';

      products.push({
        canonicalName: title,
        brand: typeof node.BrandName === 'string' ? node.BrandName : title.split(' ')[0] ?? '',
        model: '',
        variant: '',
        platform: Platform.NEWEGG_US,
        price,
        currency: 'USD',
        url: itemNumber
          ? `https://www.newegg.com/p/${itemNumber}`
          : `https://www.newegg.com/p/pl?d=${encodeURIComponent(title)}`,
        imageUrl: typeof node.ImageUrl === 'string' ? node.ImageUrl : undefined,
        availability: node.Instock !== false,
        scrapedAt: new Date(),
      });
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

/** Reads one balanced JSON object starting at `from`, respecting strings. */
function extractBalancedJson(text: string, from: number): string | null {
  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = from; i < text.length; i++) {
    const ch = text[i];

    if (inString) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }

    if (ch === '"') inString = true;
    else if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return text.slice(from, i + 1);
    }
  }

  return null;
}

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
    if ('Description' in record && 'FinalPrice' in record) out.push(record);
    for (const value of Object.values(record)) stack.push({ node: value, depth: depth + 1 });
  }

  return out;
}
