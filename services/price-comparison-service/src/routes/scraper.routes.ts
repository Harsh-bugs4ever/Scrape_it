import { Router, Request, Response } from 'express';
import { getHealthStates } from '../bright-data/scraper-health';

export const scraperRoutes = Router();

scraperRoutes.get('/health', (_req: Request, res: Response) => {
  const states = getHealthStates();
  res.json({ scrapers: states });
});
