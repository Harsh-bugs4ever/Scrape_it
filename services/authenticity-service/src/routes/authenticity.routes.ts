import { Router } from 'express';
import {
  analyzeSellerHandler,
  analyzeProductHandler,
  getAnalysis,
} from '../controllers/authenticity.controller';

export const authenticityRoutes = Router();

authenticityRoutes.post('/seller', analyzeSellerHandler);
authenticityRoutes.post('/product', analyzeProductHandler);
authenticityRoutes.get('/:id', getAnalysis);
