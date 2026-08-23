import { requireEnv, optionalEnv, envAsNumber } from '@scrapeit/shared-utils';

// Hosts like Render inject PORT and health-check that exact port, so it
// takes precedence over the per-service variable used in local dev.
export const config = {
  port: envAsNumber('PORT', envAsNumber('AUTHENTICITY_PORT', 3003)),
  mongoUri: requireEnv('MONGODB_URI'),
  brightData: {
    apiToken: requireEnv('BRIGHT_DATA_API_TOKEN'),
    amazonCollectorId: optionalEnv('BRIGHT_DATA_AMAZON_COLLECTOR_ID', ''),
  },
  llm: {
    apiKey: requireEnv('GROQ_API_KEY'),
    model: optionalEnv('GROQ_MODEL', 'openai/gpt-oss-120b'),
    baseUrl: optionalEnv('GROQ_BASE_URL', 'https://api.groq.com/openai/v1'),
  },
};
