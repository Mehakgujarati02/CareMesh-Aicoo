import { useCallback, useEffect, useState } from 'react';
import { getWorkflow, startWorkflow, subscribeToWorkflow } from '../lib/api';
import { WorkflowState } from '../types';

export function useWorkflow() {
  const [workflow, setWorkflow] = useState<WorkflowState | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submitSymptoms = useCallback(async (symptoms: string) => {
    setLoading(true);
    setError(null);
    setWorkflow(null);

    try {
      const { workflowId } = await startWorkflow(symptoms);
      const initial = await getWorkflow(workflowId);
      setWorkflow(initial);
      setLoading(false);
      return workflowId;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setLoading(false);
      throw err;
    }
  }, []);

  const listen = useCallback((workflowId: string) => {
    return subscribeToWorkflow(workflowId, setWorkflow, () => {
      getWorkflow(workflowId).then(setWorkflow).catch(() => {});
    });
  }, []);

  const reset = useCallback(() => {
    setWorkflow(null);
    setError(null);
    setLoading(false);
  }, []);

  return { workflow, loading, error, submitSymptoms, listen, reset };
}

export function useAicooStatus() {
  const [status, setStatus] = useState<{ mode: string; registeredAgents: number } | null>(null);

  useEffect(() => {
    fetch('/api/agents/aicoo/status')
      .then((r) => r.json())
      .then(setStatus)
      .catch(() => {});
  }, []);

  return status;
}
