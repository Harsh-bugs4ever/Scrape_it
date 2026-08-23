import express from 'express';
import cors from 'cors';
import { comparisonRoutes } from './routes/comparison.routes';
import { scraperRoutes } from './routes/scraper.routes';
import { createErrorHandler, createLogger } from '@scrapeit/shared-utils';

const logger = createLogger('price-comparison-service');

export function createApp() {
  const app = express();

  /* CORS_ORIGIN pins the browser origin in production (comma-separated for
     multiple). Unset means allow all, which keeps local dev frictionless. */
  const allowed = process.env.CORS_ORIGIN?.split(',').map((o) => o.trim()).filter(Boolean);
  app.use(cors(allowed?.length ? { origin: allowed } : {}));
  app.use(express.json());

  // Health check
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'price-comparison-service' });
  });

  // Routes
  app.use('/api/comparison', comparisonRoutes);
  app.use('/api/scraper', scraperRoutes);

  // Centralized error handling
  app.use(createErrorHandler(logger) as unknown as express.ErrorRequestHandler);

  return app;
}
