import { Product } from '@scrapeit/shared-types';

/**
 * Base interface for all platform adapters.
 *
 * Live scrapes go through the Web Unlocker zone: the adapter builds a search
 * URL, the provider fetches the rendered HTML, and the adapter parses it back
 * into normalized Products. The dataset hooks are retained for platforms that
 * are served by a pre-built Bright Data scraper instead.
 *
 * To add a new platform:
 * 1. Implement this interface
 * 2. Register the adapter in the comparison service
 * 3. Add it to the default platform list
 */
export interface PlatformAdapter {
  /** Platform identifier (e.g., 'amazon') */
  readonly platformName: string;

  /** Build the public search URL for a user query. */
  buildSearchUrl(query: string): string;

  /** ISO country code to route the scrape through, if the platform is geo-specific. */
  getCountry(): string | undefined;

  /** ISO currency the platform quotes in. */
  getCurrency(): string;

  /** Parse rendered search HTML into normalized Products. */
  parseSearchHtml(html: string): Product[];

  /** Bright Data collector ID — only for Scraper Studio platforms. */
  getCollectorId(): string;

  /** Bright Data dataset ID — only for pre-built dataset platforms. */
  getDatasetId(): string;

  /** Input payload for the Datasets API, when that path is used. */
  buildSearchInput(query: string): Array<Record<string, unknown>>;

  /** Map raw Datasets API rows into Products, when that path is used. */
  mapToProducts(rawData: unknown[]): Product[];
}
