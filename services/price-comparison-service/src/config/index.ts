import { requireEnv, optionalEnv, envAsNumber } from '@scrapeit/shared-utils';

// Hosts like Render inject PORT and health-check that exact port, so it
// takes precedence over the per-service variable used in local dev.
export const config = {
  port: envAsNumber('PORT', envAsNumber('PRICE_COMPARISON_PORT', 3002)),
  mongoUri: requireEnv('MONGODB_URI'),
  brightData: {
    apiToken: requireEnv('BRIGHT_DATA_API_TOKEN'),
    unlockerZone: optionalEnv('BRIGHT_DATA_UNLOCKER_ZONE', 'mcp_unlocker'),
    amazonCollectorId: optionalEnv('BRIGHT_DATA_AMAZON_COLLECTOR_ID', ''),
    flipkartCollectorId: optionalEnv('BRIGHT_DATA_FLIPKART_COLLECTOR_ID', ''),
    amazonDatasetId: optionalEnv('BRIGHT_DATA_AMAZON_DATASET_ID', ''),
    flipkartDatasetId: optionalEnv('BRIGHT_DATA_FLIPKART_DATASET_ID', ''),
  },
  llm: {
    apiKey: requireEnv('GROQ_API_KEY'),
    model: optionalEnv('GROQ_MODEL', 'openai/gpt-oss-120b'),
    baseUrl: optionalEnv('GROQ_BASE_URL', 'https://api.groq.com/openai/v1'),
  },
};
