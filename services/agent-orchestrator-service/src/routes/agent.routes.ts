import { Router } from 'express';
import { handleAgentQuery } from '../controllers/agent.controller';

export const agentRoutes = Router();

agentRoutes.post('/query', handleAgentQuery);
