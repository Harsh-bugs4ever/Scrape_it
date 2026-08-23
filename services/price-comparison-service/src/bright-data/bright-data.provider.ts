import { createLogger, ScraperError } from '@scrapeit/shared-utils';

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
   * Fetch a page through the Web Unlocker zone.
   *
   * This is the live scrape path. Unlike the Datasets API (which requires the
   * Scraper/Datasets product to be enabled on the account), Web Unlocker works
   * off a zone and returns the fully rendered HTML — proxy rotation, CAPTCHA
   * solving and bot-detection bypass all handled upstream.
   *
   * Some sites are gated behind Bright Data's KYC policy for residential
   * access and will come back as a short plain-text refusal rather than an
   * HTTP error, so the refusal is detected explicitly here.
   */
  async fetchPage(url: string, zone: string, country?: string): Promise<string> {
    logger.info('Web Unlocker fetch', { url, zone, country });

    const response = await fetch(`${this.baseUrl}/request`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiToken}`,
        'Content-Type': 'application/json',
      },
      // `country` routes the request through an exit node in that country,
      // which is what makes each Amazon marketplace return local pricing.
      body: JSON.stringify({ zone, url, format: 'raw', ...(country ? { country } : {}) }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new ScraperError('bright-data', `Unlocker fetch failed: ${response.status} ${errorText}`);
    }

    const body = await response.text();

    // A refusal arrives as a 200 with a tiny body — treat it as an error.
    if (body.length < 2000 && /Failed \(|KYC|not available for immediate residential/i.test(body)) {
      throw new ScraperError('bright-data', `Site blocked by access policy: ${body.slice(0, 180)}`);
    }

    return body;
  }

  /**
   * Trigger a data collection using a dataset ID (pre-built scrapers).
   */
  async triggerByDataset(
    datasetId: string,
    inputs: Array<Record<string, unknown>>,
  ): Promise<string> {
    // Marketplace search datasets take their input array directly. The old
    // type=discover_new&discover_by=keyword params belong to Scraper Studio
    // collectors and cause these datasets to reject the trigger.
    const url = `${this.baseUrl}/datasets/v3/trigger?dataset_id=${datasetId}&format=json`;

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
