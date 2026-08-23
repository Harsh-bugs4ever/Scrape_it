export enum Platform {
  /** Amazon India — the home market. */
  AMAZON = 'amazon',
  FLIPKART = 'flipkart',
  /** International Amazon marketplaces, reached via geo-targeted scraping. */
  AMAZON_US = 'amazon_us',
  AMAZON_UK = 'amazon_uk',
  AMAZON_DE = 'amazon_de',
  AMAZON_AE = 'amazon_ae',
  /** Non-Amazon retailers, available per country. */
  WALMART_US = 'walmart_us',
  NEWEGG_US = 'newegg_us',
  MEDIAMARKT_DE = 'mediamarkt_de',
}

/**
 * Which retailers are reachable from which country.
 *
 * Coverage is uneven by design: it reflects what can genuinely be scraped
 * today, not an aspirational list. Indian retailers other than Amazon are
 * gated behind Bright Data KYC verification, so India currently has one
 * provider while the US has three.
 */
export interface CountryConfig {
  code: string;
  label: string;
  flag: string;
  currency: string;
  platforms: Platform[];
}

export const COUNTRIES: CountryConfig[] = [
  {
    code: 'in',
    label: 'India',
    flag: '🇮🇳',
    currency: 'INR',
    platforms: [Platform.AMAZON],
  },
  {
    code: 'us',
    label: 'United States',
    flag: '🇺🇸',
    currency: 'USD',
    platforms: [Platform.AMAZON_US, Platform.WALMART_US, Platform.NEWEGG_US],
  },
  {
    code: 'gb',
    label: 'United Kingdom',
    flag: '🇬🇧',
    currency: 'GBP',
    platforms: [Platform.AMAZON_UK],
  },
  {
    code: 'de',
    label: 'Germany',
    flag: '🇩🇪',
    currency: 'EUR',
    platforms: [Platform.AMAZON_DE, Platform.MEDIAMARKT_DE],
  },
  {
    code: 'ae',
    label: 'United Arab Emirates',
    flag: '🇦🇪',
    currency: 'AED',
    platforms: [Platform.AMAZON_AE],
  },
];

export const DEFAULT_COUNTRY = 'in';

export function getCountryConfig(code: string): CountryConfig | undefined {
  return COUNTRIES.find((c) => c.code === code?.toLowerCase());
}

export enum TrustStatus {
  APPEARS_TRUSTWORTHY = 'appears_trustworthy',
  MIXED_TRUST_SIGNALS = 'mixed_trust_signals',
  POTENTIALLY_SUSPICIOUS = 'potentially_suspicious',
  INSUFFICIENT_EVIDENCE = 'insufficient_evidence',
}

export enum ScraperStatus {
  RUNNING = 'running',
  COMPLETED = 'completed',
  FAILED = 'failed',
  DEGRADED = 'degraded',
  RETRYING = 'retrying',
}

export enum ComparisonStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  PARTIAL = 'partial',
  FAILED = 'failed',
}

export enum AgentIntent {
  PRICE_COMPARISON = 'price_comparison',
  SELLER_TRUST = 'seller_trust',
  PRODUCT_TRUST = 'product_trust',
  UNKNOWN = 'unknown',
}
