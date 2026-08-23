import { Request, Response, NextFunction } from 'express';
import { validate } from '@scrapeit/shared-utils';
import { comparisonSearchSchema } from '../validation/schemas';
import { searchAndCompare, getComparisonById } from '../services/comparison.service';
import { NotFoundError } from '@scrapeit/shared-utils';

export async function searchProducts(req: Request, res: Response, next: NextFunction) {
  try {
    const input = validate(comparisonSearchSchema, req.body);
    const result = await searchAndCompare(input.query, input.platforms, input.country);

    res.json({
      comparisonId: result.comparisonId,
      status: result.status,
      searchQuery: result.searchQuery,
      normalizedProduct: result.normalizedProduct,
      platformResults: result.platformResults,
      bestOffer: result.bestOffer,
      createdAt: result.createdAt,
    });
  } catch (error) {
    next(error);
  }
}

export async function getComparison(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const result = await getComparisonById(id);

    if (!result) {
      throw new NotFoundError('Comparison');
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
}
