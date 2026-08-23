import express from 'express';
import cors from 'cors';
import { agentRoutes } from './routes/agent.routes';
import { createErrorHandler, createLogger } from '@scrapeit/shared-utils';

const logger = createLogger('agent-orchestrator');

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'agent-orchestrator-service' });
  });

  app.use('/api/agent', agentRoutes);

  app.use(createErrorHandler(logger) as unknown as express.ErrorRequestHandler);

  return app;
}
