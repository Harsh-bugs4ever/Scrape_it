import { requireEnv, optionalEnv, envAsNumber } from '@deallens/shared-utils';

export const config = {
  port: envAsNumber('PRICE_COMPARISON_PORT', 3002),
  mongoUri: requireEnv('MONGODB_URI'),
  brightData: {
    apiToken: requireEnv('BRIGHT_DATA_API_TOKEN'),
    amazonCollectorId: optionalEnv('BRIGHT_DATA_AMAZON_COLLECTOR_ID', ''),
    flipkartCollectorId: optionalEnv('BRIGHT_DATA_FLIPKART_COLLECTOR_ID', ''),
    myntraCollectorId: optionalEnv('BRIGHT_DATA_MYNTRA_COLLECTOR_ID', ''),
    amazonDatasetId: optionalEnv('BRIGHT_DATA_AMAZON_DATASET_ID', ''),
    flipkartDatasetId: optionalEnv('BRIGHT_DATA_FLIPKART_DATASET_ID', ''),
    myntraDatasetId: optionalEnv('BRIGHT_DATA_MYNTRA_DATASET_ID', ''),
  },
  llm: {
    apiKey: requireEnv('GROQ_API_KEY'),
    model: optionalEnv('GROQ_MODEL', 'llama-3.3-70b-versatile'),
    baseUrl: optionalEnv('GROQ_BASE_URL', 'https://api.groq.com/openai/v1'),
  },
};
