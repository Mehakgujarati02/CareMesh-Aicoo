import {
  AgentId,
  AgentState,
  CarePlan,
  ContextCell,
  RoutingEvent,
  WorkflowState,
  WorkflowStep,
  AGENT_IDENTITIES,
} from '@caremesh/shared';

type WorkflowListener = (state: WorkflowState) => void;

function defaultAgentStates(): Record<AgentId, AgentState> {
  return {
    coordinator: { id: 'coordinator', status: 'idle', message: 'Ready to coordinate care' },
    doctor: { id: 'doctor', status: 'idle', message: 'Standing by' },
    hospital: { id: 'hospital', status: 'idle', message: 'Standing by' },
    pharmacy: { id: 'pharmacy', status: 'idle', message: 'Standing by' },
  };
}

interface StoredWorkflow {
  id: string;
  symptoms: string;
  status: WorkflowState['status'];
  carePlan?: CarePlan;
  aicooWorkflowId?: string;
  agents: Record<AgentId, AgentState>;
  routingEvents: RoutingEvent[];
  contextCells: ContextCell[];
  steps: WorkflowStep[];
  createdAt: string;
  updatedAt: string;
}

export class WorkflowStore {
  private workflows = new Map<string, StoredWorkflow>();
  private listeners = new Map<string, Set<WorkflowListener>>();

  subscribe(workflowId: string, listener: WorkflowListener): () => void {
    if (!this.listeners.has(workflowId)) {
      this.listeners.set(workflowId, new Set());
    }
    this.listeners.get(workflowId)!.add(listener);
    return () => this.listeners.get(workflowId)?.delete(listener);
  }

  notify(workflowId: string): void {
    const state = this.getWorkflow(workflowId);
    if (!state) return;
    this.listeners.get(workflowId)?.forEach((fn) => fn(state));
  }

  createWorkflow(id: string, symptoms: string, aicooWorkflowId?: string): WorkflowState {
    const now = new Date().toISOString();
    this.workflows.set(id, {
      id,
      symptoms,
      status: 'pending',
      aicooWorkflowId,
      agents: defaultAgentStates(),
      routingEvents: [],
      contextCells: [],
      steps: [],
      createdAt: now,
      updatedAt: now,
    });
    return this.getWorkflow(id)!;
  }

  updateStatus(id: string, status: WorkflowState['status']): void {
    const wf = this.workflows.get(id);
    if (!wf) return;
    wf.status = status;
    wf.updatedAt = new Date().toISOString();
    this.notify(id);
  }

  updateAgent(
    workflowId: string,
    agentId: AgentId,
    update: Partial<Pick<AgentState, 'status' | 'message' | 'result'>>
  ): void {
    const wf = this.workflows.get(workflowId);
    if (!wf) return;

    wf.agents[agentId] = {
      ...wf.agents[agentId],
      ...update,
    };
    wf.updatedAt = new Date().toISOString();
    this.notify(workflowId);
  }

  addContextCell(workflowId: string, cell: ContextCell): void {
    const wf = this.workflows.get(workflowId);
    if (!wf) return;

    wf.contextCells.push(cell);
    wf.agents[cell.agentId].contextReceived = cell;
    wf.updatedAt = new Date().toISOString();
    this.notify(workflowId);
  }

  addRoutingEvent(workflowId: string, event: RoutingEvent): void {
    const wf = this.workflows.get(workflowId);
    if (!wf) return;

    wf.routingEvents.push(event);
    wf.updatedAt = new Date().toISOString();
    this.notify(workflowId);
  }

  addStep(workflowId: string, step: WorkflowStep): void {
    const wf = this.workflows.get(workflowId);
    if (!wf) return;

    wf.steps.push(step);
    wf.updatedAt = new Date().toISOString();
    this.notify(workflowId);
  }

  setCarePlan(workflowId: string, carePlan: CarePlan): void {
    const wf = this.workflows.get(workflowId);
    if (!wf) return;

    wf.carePlan = carePlan;
    wf.status = 'completed';
    wf.updatedAt = new Date().toISOString();
    this.notify(workflowId);
  }

  getWorkflow(id: string): WorkflowState | null {
    const wf = this.workflows.get(id);
    if (!wf) return null;

    return {
      id: wf.id,
      symptoms: wf.symptoms,
      status: wf.status,
      agents: { ...wf.agents },
      routingEvents: [...wf.routingEvents],
      contextCells: [...wf.contextCells],
      steps: [...wf.steps],
      carePlan: wf.carePlan,
      createdAt: wf.createdAt,
      updatedAt: wf.updatedAt,
    };
  }

  listWorkflows(): Array<{ id: string; symptoms: string; status: string; createdAt: string }> {
    return Array.from(this.workflows.values())
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 20)
      .map((wf) => ({
        id: wf.id,
        symptoms: wf.symptoms,
        status: wf.status,
        createdAt: wf.createdAt,
      }));
  }
}

export const workflowStore = new WorkflowStore();
