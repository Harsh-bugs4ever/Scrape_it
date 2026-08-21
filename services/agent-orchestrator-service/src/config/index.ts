import { requireEnv, optionalEnv, envAsNumber } from '@deallens/shared-utils';

export const config = {
  port: envAsNumber('ORCHESTRATOR_PORT', 3001),
  openai: {
    apiKey: requireEnv('OPENAI_API_KEY'),
    model: optionalEnv('OPENAI_MODEL', 'gpt-4o-mini'),
  },
  services: {
    priceComparisonUrl: optionalEnv('PRICE_COMPARISON_URL', 'http://localhost:3002'),
    authenticityUrl: optionalEnv('AUTHENTICITY_URL', 'http://localhost:3003'),
  },
};
