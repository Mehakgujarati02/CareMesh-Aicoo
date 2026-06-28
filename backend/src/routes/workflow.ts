import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { aicooClient } from '../aicoo/client';
import { orchestrateCareWorkflow } from '../services/orchestrator';
import { workflowStore } from '../store/workflowStore';

export const workflowRouter = Router();

workflowRouter.post('/', async (req: Request, res: Response) => {
  const { symptoms } = req.body as { symptoms?: string };

  if (!symptoms?.trim()) {
    res.status(400).json({ error: 'Symptoms are required' });
    return;
  }

  const workflowId = uuidv4();
  const trimmed = symptoms.trim();

  const aicooRegistration = await aicooClient.registerWorkflow(workflowId, trimmed);
  workflowStore.createWorkflow(workflowId, trimmed, aicooRegistration.aicooWorkflowId);

  orchestrateCareWorkflow(workflowId, trimmed).catch((err) => {
    console.error('Workflow orchestration failed:', err);
    workflowStore.updateStatus(workflowId, 'failed');
  });

  res.status(201).json({
    workflowId,
    aicooWorkflowId: aicooRegistration.aicooWorkflowId,
    message: 'Care coordination started — Aicoo is routing to specialist agents',
  });
});

workflowRouter.get('/:id', (req: Request, res: Response) => {
  const state = workflowStore.getWorkflow(req.params.id);
  if (!state) {
    res.status(404).json({ error: 'Workflow not found' });
    return;
  }
  res.json(state);
});

workflowRouter.get('/:id/stream', (req: Request, res: Response) => {
  const { id } = req.params;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  const send = () => {
    const state = workflowStore.getWorkflow(id);
    if (state) {
      res.write(`data: ${JSON.stringify(state)}\n\n`);
    }
  };

  send();
  const unsubscribe = workflowStore.subscribe(id, send);

  req.on('close', () => {
    unsubscribe();
    res.end();
  });
});

workflowRouter.get('/', (_req: Request, res: Response) => {
  res.json(workflowStore.listWorkflows());
});
