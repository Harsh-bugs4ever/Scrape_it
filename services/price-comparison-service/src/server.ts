import mongoose from 'mongoose';
import { createApp } from './app';
import { config } from './config';
import { createLogger } from '@deallens/shared-utils';

const logger = createLogger('price-comparison-service');

async function start() {
  try {
    await mongoose.connect(config.mongoUri);
    logger.info('Connected to MongoDB');

    const app = createApp();
    app.listen(config.port, () => {
      logger.info(`Price Comparison Service running on port ${config.port}`);
    });
  } catch (error) {
    logger.error('Failed to start service', { error });
    process.exit(1);
  }
}

start();
