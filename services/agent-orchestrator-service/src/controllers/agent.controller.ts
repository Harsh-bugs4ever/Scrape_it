import { Request, Response, NextFunction } from 'express';
import { validate, z } from '@deallens/shared-utils';
import { processAgentQuery } from '../agent/agent';

const agentQuerySchema = z.object({
  query: z.string().min(2).max(500),
  context: z.record(z.unknown()).optional(),
});

export async function handleAgentQuery(req: Request, res: Response, next: NextFunction) {
  try {
    const input = validate(agentQuerySchema, req.body);
    const result = await processAgentQuery(input.query);
    res.json(result);
  } catch (error) {
    next(error);
  }
}
