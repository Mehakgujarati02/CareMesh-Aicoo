import { Router, Request, Response } from 'express';
import { AGENT_IDENTITIES } from '@caremesh/shared';
import { aicooClient } from '../aicoo/client';

export const agentsRouter = Router();

agentsRouter.get('/', (_req: Request, res: Response) => {
  const registered = aicooClient.getRegisteredAgents();
  res.json({
    agents: Object.values(AGENT_IDENTITIES).map((identity) => {
      const reg = registered.find((r) => r.id === identity.id);
      return {
        ...identity,
        aicooAgentId: reg?.aicooAgentId,
        capabilities: reg?.capabilities ?? [],
        organization: reg?.organization ?? identity.organization,
      };
    }),
    coordinationLayer: 'Aicoo',
    mode: process.env.AICOO_MODE ?? 'mock',
  });
});

agentsRouter.get('/aicoo/status', (_req: Request, res: Response) => {
  res.json({
    platform: 'Aicoo',
    mode: process.env.AICOO_MODE ?? 'mock',
    workspaceId: process.env.AICOO_WORKSPACE_ID ?? 'caremesh-demo',
    registeredAgents: aicooClient.getRegisteredAgents().length,
    capabilities: [
      'agent-registration',
      'context-routing',
      'mountable-context-cells',
      'workflow-state',
      'cross-org-handshake',
    ],
  });
});
