import { requireEnv, optionalEnv, envAsNumber } from '@deallens/shared-utils';

export const config = {
  port: envAsNumber('AUTHENTICITY_PORT', 3003),
  mongoUri: requireEnv('MONGODB_URI'),
  brightData: {
    apiToken: requireEnv('BRIGHT_DATA_API_TOKEN'),
    amazonCollectorId: optionalEnv('BRIGHT_DATA_AMAZON_COLLECTOR_ID', ''),
  },
  llm: {
    apiKey: requireEnv('GROQ_API_KEY'),
    model: optionalEnv('GROQ_MODEL', 'llama-3.3-70b-versatile'),
    baseUrl: optionalEnv('GROQ_BASE_URL', 'https://api.groq.com/openai/v1'),
  },
};
