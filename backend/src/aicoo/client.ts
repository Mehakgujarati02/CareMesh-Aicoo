import { AgentId, AGENT_IDENTITIES, ContextCell } from '@caremesh/shared';
import { v4 as uuidv4 } from 'uuid';

export interface RegisteredAgent {
  id: AgentId;
  aicooAgentId: string;
  name: string;
  organization: string;
  capabilities: string[];
  accessPolicies: Record<string, string[]>;
}

export interface AicooRouteRequest {
  workflowId: string;
  from: AgentId;
  to: AgentId;
  context: Record<string, unknown>;
  accessPolicy: string[];
  message: string;
}

export interface AicooRouteResult {
  contextCell: ContextCell;
  routingId: string;
  aicooTraceId: string;
}

export interface AicooWorkflowRegistration {
  aicooWorkflowId: string;
  registeredAgents: RegisteredAgent[];
}

/**
 * Aicoo Coordination Layer
 *
 * Architecture:
 *   Frontend → Coordinator → Aicoo → Individual Agents → Responses → Coordinator → Frontend
 *
 * In mock mode, simulates Aicoo's MCP-native coordination:
 * - Agent registration & discovery
 * - Access-aware context routing via Mountable Context Cells
 * - Workflow state persistence
 * - Cross-organization agent handshakes
 *
 * Set AICOO_MODE=live + AICOO_API_KEY to connect to production Aicoo API.
 */
export class AicooClient {
  private mode: 'mock' | 'live';
  private apiUrl: string;
  private apiKey: string;
  private workspaceId: string;
  private registry = new Map<AgentId, RegisteredAgent>();

  constructor() {
    this.mode = (process.env.AICOO_MODE as 'mock' | 'live') ?? 'mock';
    this.apiUrl = process.env.AICOO_API_URL ?? 'https://api.aicoo.io/v1';
    this.apiKey = process.env.AICOO_API_KEY ?? '';
    this.workspaceId = process.env.AICOO_WORKSPACE_ID ?? 'caremesh-demo';
    this.registerDefaultAgents();
  }

  private registerDefaultAgents(): void {
    const agents: RegisteredAgent[] = [
      {
        id: 'coordinator',
        aicooAgentId: `aicoo-${this.workspaceId}-nova`,
        name: AGENT_IDENTITIES.coordinator.name,
        organization: AGENT_IDENTITIES.coordinator.organization,
        capabilities: ['orchestrate', 'route', 'aggregate', 'context-mount'],
        accessPolicies: {
          doctor: ['symptoms', 'patient-intake', 'priority'],
          hospital: ['symptoms', 'location', 'insurance-hint'],
          pharmacy: ['symptoms', 'medication-history-hint', 'allergies-hint'],
        },
      },
      {
        id: 'doctor',
        aicooAgentId: `aicoo-${this.workspaceId}-dr-pulse`,
        name: AGENT_IDENTITIES.doctor.name,
        organization: AGENT_IDENTITIES.doctor.organization,
        capabilities: ['symptom-review', 'triage', 'diagnosis-draft'],
        accessPolicies: { coordinator: ['diagnosis', 'urgency', 'recommendations'] },
      },
      {
        id: 'hospital',
        aicooAgentId: `aicoo-${this.workspaceId}-atlas`,
        name: AGENT_IDENTITIES.hospital.name,
        organization: AGENT_IDENTITIES.hospital.organization,
        capabilities: ['facility-search', 'insurance-verify', 'lab-booking'],
        accessPolicies: { coordinator: ['facility', 'insurance', 'lab-slot'] },
      },
      {
        id: 'pharmacy',
        aicooAgentId: `aicoo-${this.workspaceId}-medi`,
        name: AGENT_IDENTITIES.pharmacy.name,
        organization: AGENT_IDENTITIES.pharmacy.organization,
        capabilities: ['medication-guidance', 'interaction-check', 'refill-plan'],
        accessPolicies: { coordinator: ['medications', 'guidance', 'interactions'] },
      },
    ];

    for (const agent of agents) {
      this.registry.set(agent.id, agent);
    }
  }

  getRegisteredAgents(): RegisteredAgent[] {
    return Array.from(this.registry.values());
  }

  async registerWorkflow(workflowId: string, symptoms: string): Promise<AicooWorkflowRegistration> {
    if (this.mode === 'live' && this.apiKey) {
      return this.liveRegisterWorkflow(workflowId, symptoms);
    }
    return {
      aicooWorkflowId: `aicoo-wf-${workflowId}`,
      registeredAgents: this.getRegisteredAgents(),
    };
  }

  async routeRequest(request: AicooRouteRequest): Promise<AicooRouteResult> {
    if (this.mode === 'live' && this.apiKey) {
      return this.liveRouteRequest(request);
    }

    const targetAgent = this.registry.get(request.to);
    if (!targetAgent) {
      throw new Error(`Agent ${request.to} not registered with Aicoo`);
    }

    const allowedFields = this.registry.get(request.from)?.accessPolicies[request.to] ?? [];
    const scopedContext: Record<string, unknown> = {};
    for (const field of allowedFields) {
      if (field in request.context) {
        scopedContext[field] = request.context[field];
      }
    }

    const contextCell: ContextCell = {
      id: uuidv4(),
      agentId: request.to,
      label: `MCC → ${targetAgent.name}`,
      data: {
        ...scopedContext,
        _aicoo: {
          traceId: uuidv4(),
          from: request.from,
          to: request.to,
          organization: targetAgent.organization,
          accessPolicy: request.accessPolicy,
          mountedAt: new Date().toISOString(),
        },
      },
      accessPolicy: request.accessPolicy,
      createdAt: new Date().toISOString(),
    };

    return {
      contextCell,
      routingId: uuidv4(),
      aicooTraceId: (contextCell.data._aicoo as { traceId: string }).traceId,
    };
  }

  async storeWorkflowState(workflowId: string, state: Record<string, unknown>): Promise<void> {
    if (this.mode === 'live' && this.apiKey) {
      await fetch(`${this.apiUrl}/workflows/${workflowId}/state`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ workspaceId: this.workspaceId, state }),
      });
    }
  }

  private async liveRegisterWorkflow(
    workflowId: string,
    symptoms: string
  ): Promise<AicooWorkflowRegistration> {
    const res = await fetch(`${this.apiUrl}/workflows`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        workspaceId: this.workspaceId,
        externalId: workflowId,
        metadata: { symptoms, platform: 'caremesh-ai' },
        agents: this.getRegisteredAgents().map((a) => a.aicooAgentId),
      }),
    });

    if (!res.ok) {
      throw new Error(`Aicoo workflow registration failed: ${res.statusText}`);
    }

    const data = (await res.json()) as { id: string };
    return {
      aicooWorkflowId: data.id,
      registeredAgents: this.getRegisteredAgents(),
    };
  }

  private async liveRouteRequest(request: AicooRouteRequest): Promise<AicooRouteResult> {
    const res = await fetch(`${this.apiUrl}/route`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        workspaceId: this.workspaceId,
        workflowId: request.workflowId,
        from: request.from,
        to: request.to,
        context: request.context,
        accessPolicy: request.accessPolicy,
        message: request.message,
      }),
    });

    if (!res.ok) {
      throw new Error(`Aicoo routing failed: ${res.statusText}`);
    }

    const data = (await res.json()) as {
      contextCell: ContextCell;
      routingId: string;
      traceId: string;
    };

    return {
      contextCell: data.contextCell,
      routingId: data.routingId,
      aicooTraceId: data.traceId,
    };
  }
}

export const aicooClient = new AicooClient();
