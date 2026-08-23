import express from 'express';
import cors from 'cors';
import { agentRoutes } from './routes/agent.routes';
import { createErrorHandler, createLogger } from '@scrapeit/shared-utils';

const logger = createLogger('agent-orchestrator');

export function createApp() {
  const app = express();

  /* CORS_ORIGIN pins the browser origin in production (comma-separated for
     multiple). Unset means allow all, which keeps local dev frictionless. */
  const allowed = process.env.CORS_ORIGIN?.split(',').map((o) => o.trim()).filter(Boolean);
  app.use(cors(allowed?.length ? { origin: allowed } : {}));
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'agent-orchestrator-service' });
  });

  app.use('/api/agent', agentRoutes);

  app.use(createErrorHandler(logger) as unknown as express.ErrorRequestHandler);

  return app;
}
