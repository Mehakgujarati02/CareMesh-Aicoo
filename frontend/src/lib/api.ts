import { WorkflowState } from '../types';

const API_BASE = '/api';

export async function startWorkflow(symptoms: string): Promise<{ workflowId: string }> {
  const res = await fetch(`${API_BASE}/workflows`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ symptoms }),
  });
  if (!res.ok) throw new Error('Failed to start workflow');
  return res.json();
}

export async function getWorkflow(id: string): Promise<WorkflowState> {
  const res = await fetch(`${API_BASE}/workflows/${id}`);
  if (!res.ok) throw new Error('Workflow not found');
  return res.json();
}

export function subscribeToWorkflow(
  id: string,
  onUpdate: (state: WorkflowState) => void,
  onError?: (err: Event) => void
): () => void {
  const source = new EventSource(`${API_BASE}/workflows/${id}/stream`);

  source.onmessage = (event) => {
    try {
      onUpdate(JSON.parse(event.data));
    } catch {
      /* ignore parse errors */
    }
  };

  source.onerror = (err) => {
    onError?.(err);
  };

  return () => source.close();
}

export async function getAgents() {
  const res = await fetch(`${API_BASE}/agents`);
  if (!res.ok) throw new Error('Failed to fetch agents');
  return res.json();
}

export async function getAicooStatus() {
  const res = await fetch(`${API_BASE}/agents/aicoo/status`);
  if (!res.ok) throw new Error('Failed to fetch Aicoo status');
  return res.json();
}
