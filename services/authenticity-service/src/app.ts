import express from 'express';
import cors from 'cors';
import { authenticityRoutes } from './routes/authenticity.routes';
import { createErrorHandler, createLogger } from '@scrapeit/shared-utils';

const logger = createLogger('authenticity-service');

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'authenticity-service' });
  });

  app.use('/api/authenticity', authenticityRoutes);

  app.use(createErrorHandler(logger) as unknown as express.ErrorRequestHandler);

  return app;
}
