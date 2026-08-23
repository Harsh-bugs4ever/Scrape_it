export enum Platform {
  /** Amazon India — the home market. */
  AMAZON = 'amazon',
  FLIPKART = 'flipkart',
  /** International Amazon marketplaces, reached via geo-targeted scraping. */
  AMAZON_US = 'amazon_us',
  AMAZON_UK = 'amazon_uk',
  AMAZON_DE = 'amazon_de',
  AMAZON_AE = 'amazon_ae',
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
