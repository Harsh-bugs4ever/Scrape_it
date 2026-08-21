import { createLogger, ScraperError } from '@deallens/shared-utils';

const logger = createLogger('bright-data-provider');

export interface BrightDataTriggerResponse {
  snapshot_id?: string;
  collection_id?: string;
  status?: string;
}

/**
 * Abstracted Bright Data provider that supports both the Datasets API
 * (/datasets/v3/trigger) and the Scraper Studio API (/dca/trigger).
 *
 * Self-healing: Bright Data's managed scrapers have built-in self-healing
 * that auto-adjusts selectors when site structures change. Our integration
 * leverages this by using the managed API endpoints. When validation fails
 * after collection, we re-trigger (which benefits from updated selectors)
 * and validate again.
 */
export class BrightDataProvider {
  private apiToken: string;
  private baseUrl = 'https://api.brightdata.com';

  constructor(apiToken: string) {
    this.apiToken = apiToken;
  }

  /**
   * Trigger a data collection using a dataset ID (pre-built scrapers).
   */
  async triggerByDataset(
    datasetId: string,
    inputs: Array<{ url?: string; keyword?: string }>,
  ): Promise<string> {
    const url = `${this.baseUrl}/datasets/v3/trigger?dataset_id=${datasetId}&format=json&type=discover_new&discover_by=keyword`;

    logger.info('Triggering Bright Data dataset collection', { datasetId, inputCount: inputs.length });

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(inputs),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new ScraperError('bright-data', `Dataset trigger failed: ${response.status} ${errorText}`);
    }

    const data = (await response.json()) as BrightDataTriggerResponse;
    const snapshotId = data.snapshot_id || '';

    logger.info('Dataset collection triggered', { datasetId, snapshotId });
    return snapshotId;
  }

  /**
   * Trigger a data collection using a custom collector ID (Scraper Studio).
   */
  async triggerByCollector(
    collectorId: string,
    inputs: Array<{ url?: string; keyword?: string }>,
  ): Promise<string> {
    const url = `${this.baseUrl}/dca/trigger?collector=${collectorId}&queue_next=1`;

    logger.info('Triggering Bright Data collector', { collectorId, inputCount: inputs.length });

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(inputs),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new ScraperError('bright-data', `Collector trigger failed: ${response.status} ${errorText}`);
    }

    const data = (await response.json()) as BrightDataTriggerResponse;
    const collectionId = data.collection_id || '';

    logger.info('Collector triggered', { collectorId, collectionId });
    return collectionId;
  }

  /**
   * Get the status/progress of a snapshot.
   */
  async getSnapshotStatus(snapshotId: string): Promise<{ status: string; progress?: number }> {
    const url = `${this.baseUrl}/datasets/v3/progress/${snapshotId}`;

    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${this.apiToken}` },
    });

    if (!response.ok) {
      return { status: 'unknown' };
    }

    const data = (await response.json()) as { status: string; progress?: number };
    return data;
  }

  /**
   * Retrieve completed collection results from a snapshot.
   */
  async getSnapshotResults(snapshotId: string): Promise<unknown[]> {
    const url = `${this.baseUrl}/datasets/v3/snapshot/${snapshotId}?format=json`;

    logger.info('Fetching snapshot results', { snapshotId });

    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${this.apiToken}` },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new ScraperError('bright-data', `Failed to get results: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    return Array.isArray(data) ? data : [data];
  }

  /**
   * Retrieve results from a DCA (custom collector) collection.
   */
  async getCollectorResults(collectionId: string): Promise<unknown[]> {
    const url = `${this.baseUrl}/dca/dataset?id=${collectionId}`;

    logger.info('Fetching collector results', { collectionId });

    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${this.apiToken}` },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new ScraperError('bright-data', `Failed to get collector results: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    return Array.isArray(data) ? data : [data];
  }

  /**
   * Poll for completion with exponential backoff.
   * Returns the final results when ready.
   */
  async waitForCompletion(
    snapshotId: string,
    maxWaitMs: number = 120000,
    isCollector: boolean = false,
  ): Promise<unknown[]> {
    const startTime = Date.now();
    let delay = 5000; // start with 5s

    while (Date.now() - startTime < maxWaitMs) {
      await this.sleep(delay);

      if (!isCollector) {
        const status = await this.getSnapshotStatus(snapshotId);
        logger.info('Polling snapshot status', { snapshotId, status: status.status });

        if (status.status === 'ready') {
          return this.getSnapshotResults(snapshotId);
        }
        if (status.status === 'failed') {
          throw new ScraperError('bright-data', `Snapshot ${snapshotId} failed`);
        }
      }

      // Increase delay with cap at 15s
      delay = Math.min(delay * 1.5, 15000);
    }

    throw new ScraperError('bright-data', `Timed out waiting for snapshot ${snapshotId}`);
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
