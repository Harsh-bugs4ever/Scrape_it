import { Router } from 'express';
import { searchProducts, getComparison } from '../controllers/comparison.controller';

export const comparisonRoutes = Router();

comparisonRoutes.post('/search', searchProducts);
comparisonRoutes.get('/:id', getComparison);
