import { z } from '@deallens/shared-utils';
import { Platform } from '@deallens/shared-types';

export const comparisonSearchSchema = z.object({
  query: z.string().min(2).max(200),
  platforms: z
    .array(z.nativeEnum(Platform))
    .optional()
    .default([Platform.AMAZON, Platform.FLIPKART, Platform.MYNTRA]),
});

export type ComparisonSearchInput = z.infer<typeof comparisonSearchSchema>;
