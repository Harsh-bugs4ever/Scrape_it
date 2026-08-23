import { z } from '@scrapeit/shared-utils';
import { Platform } from '@scrapeit/shared-types';

export const comparisonSearchSchema = z.object({
  query: z.string().min(2).max(200),
  /** ISO country code. Determines which retailers are searched. */
  country: z.string().length(2).optional(),
  /** Explicit platform override; normally derived from `country`. */
  platforms: z
    .array(z.nativeEnum(Platform))
    .optional()
    .default([]),
});

export type ComparisonSearchInput = z.infer<typeof comparisonSearchSchema>;
