import { createLogger } from '@scrapeit/shared-utils';
import { safeValidate, z } from '@scrapeit/shared-utils';
import { ScraperStatus } from '@scrapeit/shared-types';
import type { ValidationResult } from '@scrapeit/shared-types';

const logger = createLogger('scraper-health');

/** Expected minimum schema for scraped product data */
const scrapedProductSchema = z.object({
  title: z.string().optional(),
  name: z.string().optional(),
  price: z.union([z.number(), z.string()]).optional(),
  final_price: z.union([z.number(), z.string()]).optional(),
  url: z.string().optional(),
  link: z.string().optional(),
});

export interface ScraperHealthState {
  platform: string;
  collectorId: string;
  status: ScraperStatus;
  lastRunAt: Date;
  lastSuccessAt?: Date;
  failureCount: number;
  consecutiveFailures: number;
  validationErrors: string[];
}

// In-memory health state per platform
const healthStates = new Map<string, ScraperHealthState>();

/**
 * Validate scraped output against expected schema.
 * Returns a ValidationResult indicating whether data looks valid.
 */
export function validateScrapedOutput(data: unknown[]): ValidationResult {
  if (!Array.isArray(data) || data.length === 0) {
    return {
      valid: false,
      errors: ['No data returned from scraper'],
      missingFields: [],
      degraded: true,
    };
  }

  const errors: string[] = [];
  const missingFields: string[] = [];
  let validCount = 0;

  for (const item of data) {
    const result = safeValidate(scrapedProductSchema, item);
    if (result.success) {
      const d = result.data;
      // Check that at least title/name and price exist
      if (!d.title && !d.name) missingFields.push('title/name');
      if (!d.price && !d.final_price) missingFields.push('price');
      if (!d.url && !d.link) missingFields.push('url');

      if ((d.title || d.name) && (d.price || d.final_price)) {
        validCount++;
      }
    } else {
      errors.push(...result.errors);
    }
  }

  const degraded = validCount === 0 && data.length > 0;

  return {
    valid: validCount > 0,
    errors: [...new Set(errors)],
    missingFields: [...new Set(missingFields)],
    degraded,
  };
}

/**
 * Record scraper execution result for health tracking.
 */
export function recordScraperExecution(
  platform: string,
  collectorId: string,
  success: boolean,
  validationErrors: string[] = [],
): void {
  const existing = healthStates.get(platform);
  const now = new Date();

  if (existing) {
    existing.lastRunAt = now;
    existing.validationErrors = validationErrors;
    if (success) {
      existing.status = ScraperStatus.COMPLETED;
      existing.lastSuccessAt = now;
      existing.consecutiveFailures = 0;
    } else {
      existing.failureCount++;
      existing.consecutiveFailures++;
      existing.status =
        existing.consecutiveFailures >= 3 ? ScraperStatus.FAILED : ScraperStatus.DEGRADED;
    }
  } else {
    healthStates.set(platform, {
      platform,
      collectorId,
      status: success ? ScraperStatus.COMPLETED : ScraperStatus.DEGRADED,
      lastRunAt: now,
      lastSuccessAt: success ? now : undefined,
      failureCount: success ? 0 : 1,
      consecutiveFailures: success ? 0 : 1,
      validationErrors,
    });
  }

  logger.info('Scraper health updated', { platform, success, validationErrors });
}

/**
 * Get current health states for all tracked platforms.
 */
export function getHealthStates(): ScraperHealthState[] {
  return Array.from(healthStates.values());
}
