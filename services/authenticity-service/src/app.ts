import express from 'express';
import cors from 'cors';
import { authenticityRoutes } from './routes/authenticity.routes';
import { createErrorHandler, createLogger } from '@scrapeit/shared-utils';

const logger = createLogger('authenticity-service');

export function createApp() {
  const app = express();

  /* CORS_ORIGIN pins the browser origin in production (comma-separated for
     multiple). Unset means allow all, which keeps local dev frictionless. */
  const allowed = process.env.CORS_ORIGIN?.split(',').map((o) => o.trim()).filter(Boolean);
  app.use(cors(allowed?.length ? { origin: allowed } : {}));
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'authenticity-service' });
  });

  app.use('/api/authenticity', authenticityRoutes);

  app.use(createErrorHandler(logger) as unknown as express.ErrorRequestHandler);

  return app;
}
