import { ScraperStatus } from './enums';

export interface BrightDataConfig {
  apiToken: string;
  collectorId: string;
  datasetId?: string;
}

export interface BrightDataInput {
  url?: string;
  keyword?: string;
  [key: string]: unknown;
}

export interface BrightDataCollectionResult {
  collectionId: string;
  status: ScraperStatus;
  data: unknown[];
  startedAt: Date;
  completedAt?: Date;
}

export interface ScraperHealthRecord {
  collectorId: string;
  platform: string;
  status: ScraperStatus;
  lastRunAt: Date;
  lastSuccessAt?: Date;
  failureCount: number;
  validationErrors?: string[];
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  missingFields: string[];
  degraded: boolean;
}
