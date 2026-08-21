import { Request, Response, NextFunction } from 'express';
import { validate, z } from '@deallens/shared-utils';
import { Platform } from '@deallens/shared-types';
import {
  analyzeSellerTrust,
  analyzeProductTrust,
  getTrustAnalysisById,
} from '../services/authenticity.service';
import { NotFoundError } from '@deallens/shared-utils';

const sellerTrustSchema = z.object({
  sellerName: z.string().min(1).max(200),
  platform: z.nativeEnum(Platform).optional().default(Platform.AMAZON),
  reviews: z.array(z.string()).optional(),
});

const productTrustSchema = z.object({
  productUrl: z.string().min(1).max(2000),
  platform: z.nativeEnum(Platform).optional(),
});

export async function analyzeSellerHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const input = validate(sellerTrustSchema, req.body);
    const result = await analyzeSellerTrust(input.sellerName, input.platform, input.reviews);

    res.json({
      analysisId: result.analysisId,
      seller: result.seller,
      trustScore: result.trustScore,
      status: result.status,
      positiveSignals: result.positiveSignals,
      riskSignals: result.riskSignals,
      sentimentSummary: {
        positiveRatio: result.sentimentSummary.positiveRatio,
        negativeRatio: result.sentimentSummary.negativeRatio,
        totalReviews: result.sentimentSummary.totalCount,
      },
      repetitionAnalysis: {
        repetitionRate: result.repetitionSummary.repetitionRate,
        level: result.repetitionSummary.level,
      },
      methodologyVersion: result.methodologyVersion,
      analyzedAt: result.analyzedAt,
    });
  } catch (error) {
    next(error);
  }
}

export async function analyzeProductHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const input = validate(productTrustSchema, req.body);
    const result = await analyzeProductTrust(input.productUrl, input.platform);

    res.json({
      analysisId: result.analysisId,
      seller: result.seller,
      trustScore: result.trustScore,
      status: result.status,
      positiveSignals: result.positiveSignals,
      riskSignals: result.riskSignals,
      sentimentSummary: {
        positiveRatio: result.sentimentSummary.positiveRatio,
        negativeRatio: result.sentimentSummary.negativeRatio,
        totalReviews: result.sentimentSummary.totalCount,
      },
      repetitionAnalysis: {
        repetitionRate: result.repetitionSummary.repetitionRate,
        level: result.repetitionSummary.level,
      },
      methodologyVersion: result.methodologyVersion,
      analyzedAt: result.analyzedAt,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAnalysis(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const result = await getTrustAnalysisById(id);
    if (!result) throw new NotFoundError('Trust Analysis');
    res.json(result);
  } catch (error) {
    next(error);
  }
}
