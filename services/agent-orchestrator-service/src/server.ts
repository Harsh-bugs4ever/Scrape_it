import { createApp } from './app';
import { config } from './config';
import { createLogger } from '@scrapeit/shared-utils';

const logger = createLogger('agent-orchestrator');

async function start() {
  try {
    const app = createApp();
    app.listen(config.port, () => {
      logger.info(`Agent Orchestrator Service running on port ${config.port}`);
    });
  } catch (error) {
    logger.error('Failed to start service', { error });
    process.exit(1);
  }
}

start();
