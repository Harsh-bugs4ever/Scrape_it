import { requireEnv, optionalEnv, envAsNumber } from '@deallens/shared-utils';

export const config = {
  port: envAsNumber('ORCHESTRATOR_PORT', 3001),
  llm: {
    apiKey: requireEnv('GROQ_API_KEY'),
    model: optionalEnv('GROQ_MODEL', 'llama-3.3-70b-versatile'),
    baseUrl: optionalEnv('GROQ_BASE_URL', 'https://api.groq.com/openai/v1'),
  },
  services: {
    priceComparisonUrl: optionalEnv('PRICE_COMPARISON_URL', 'http://localhost:3002'),
    authenticityUrl: optionalEnv('AUTHENTICITY_URL', 'http://localhost:3003'),
  },
};
