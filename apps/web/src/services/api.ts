import axios from 'axios';

const ORCHESTRATOR_URL = import.meta.env.VITE_ORCHESTRATOR_URL || 'http://localhost:3001';
const PRICE_SERVICE_URL = import.meta.env.VITE_PRICE_SERVICE_URL || 'http://localhost:3002';
const AUTH_SERVICE_URL = import.meta.env.VITE_AUTH_SERVICE_URL || 'http://localhost:3003';

export const orchestratorApi = axios.create({ baseURL: ORCHESTRATOR_URL });
export const priceApi = axios.create({ baseURL: PRICE_SERVICE_URL });
export const authApi = axios.create({ baseURL: AUTH_SERVICE_URL });

// Agent query
export async function agentQuery(query: string) {
  const { data } = await orchestratorApi.post('/api/agent/query', { query });
  return data;
}

// Price comparison
export async function searchComparison(query: string, country?: string) {
  const { data } = await priceApi.post('/api/comparison/search', { query, country });
  return data;
}

export async function getComparison(id: string) {
  const { data } = await priceApi.get(`/api/comparison/${id}`);
  return data;
}

// Authenticity
export async function analyzeSeller(sellerName: string, platform?: string) {
  const { data } = await authApi.post('/api/authenticity/seller', { sellerName, platform });
  return data;
}

export async function analyzeProduct(productUrl: string, platform?: string) {
  const { data } = await authApi.post('/api/authenticity/product', { productUrl, platform });
  return data;
}

// Fetch a stored trust analysis by id. The GET route returns the raw
// persisted document, whose shape differs from the POST response — callers
// normalize it (see normalizeTrustAnalysis in TrustResultsPage).
export async function getTrustAnalysis(id: string) {
  const { data } = await authApi.get(`/api/authenticity/${id}`);
  return data;
}

// Scraper health
export async function getScraperHealth() {
  const { data } = await priceApi.get('/api/scraper/health');
  return data;
}
