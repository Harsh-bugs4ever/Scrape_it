import { Product } from '@deallens/shared-types';

/**
 * Base interface for all platform adapters.
 * Each adapter knows how to build inputs for Bright Data
 * and how to map raw scraped data to normalized Product objects.
 *
 * To add a new platform:
 * 1. Create a new adapter implementing this interface
 * 2. Add the collector/dataset ID to config
 * 3. Register the adapter in the comparison service
 */
export interface PlatformAdapter {
  /** Platform identifier (e.g., 'amazon') */
  readonly platformName: string;

  /** Bright Data collector ID for this platform */
  getCollectorId(): string;

  /** Bright Data dataset ID for this platform (pre-built scrapers) */
  getDatasetId(): string;

  /**
   * Build the input payload for Bright Data.
   * Converts a user search query into platform-specific search parameters.
   */
  buildSearchInput(query: string): Array<{ url?: string; keyword?: string; [key: string]: unknown }>;

  /**
   * Map raw scraped data from Bright Data into normalized Product objects.
   * This handles platform-specific field names and data formats.
   */
  mapToProducts(rawData: unknown[]): Product[];
}
