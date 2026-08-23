import { requireEnv, optionalEnv, envAsNumber } from '@scrapeit/shared-utils';

// Hosts like Render inject PORT and health-check that exact port, so it
// takes precedence over the per-service variable used in local dev.
export const config = {
  port: envAsNumber('PORT', envAsNumber('ORCHESTRATOR_PORT', 3001)),
  llm: {
    apiKey: requireEnv('GROQ_API_KEY'),
    model: optionalEnv('GROQ_MODEL', 'openai/gpt-oss-120b'),
    baseUrl: optionalEnv('GROQ_BASE_URL', 'https://api.groq.com/openai/v1'),
  },
  services: {
    priceComparisonUrl: optionalEnv('PRICE_COMPARISON_URL', 'http://localhost:3002'),
    authenticityUrl: optionalEnv('AUTHENTICITY_URL', 'http://localhost:3003'),
  },
};
