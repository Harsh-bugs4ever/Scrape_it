import { z } from '@scrapeit/shared-utils';
import { Platform } from '@scrapeit/shared-types';

export const comparisonSearchSchema = z.object({
  query: z.string().min(2).max(200),
  platforms: z
    .array(z.nativeEnum(Platform))
    .optional()
    // Default is every Amazon marketplace. Flipkart is omitted until Bright
    // Data KYC clears — it currently fails with an access-policy error.
    .default([
      Platform.AMAZON,
      Platform.AMAZON_US,
      Platform.AMAZON_UK,
      Platform.AMAZON_DE,
      Platform.AMAZON_AE,
    ]),
});

export type ComparisonSearchInput = z.infer<typeof comparisonSearchSchema>;
