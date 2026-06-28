export type AgentId = 'coordinator' | 'doctor' | 'hospital' | 'pharmacy';

export type AgentStatus = 'idle' | 'processing' | 'completed';

export interface AgentIdentity {
  id: AgentId;
  name: string;
  emoji: string;
  role: string;
  tagline: string;
  organization: string;
}

export interface ContextCell {
  id: string;
  agentId: AgentId;
  label: string;
  data: Record<string, unknown>;
  accessPolicy: string[];
  createdAt: string;
}

export interface RoutingEvent {
  id: string;
  from: AgentId;
  to: AgentId;
  contextCellId: string;
  message: string;
  timestamp: string;
}

export interface AgentState {
  id: AgentId;
  status: AgentStatus;
  message: string;
  contextReceived?: ContextCell;
  result?: Record<string, unknown>;
}

export interface WorkflowStep {
  id: string;
  agentId: AgentId;
  label: string;
  status: AgentStatus;
  timestamp: string;
}

export interface CarePlan {
  summary: string;
  diagnosis: string;
  hospital: {
    name: string;
    distance: string;
    insuranceAccepted: boolean;
    labAppointment: string;
  };
  medications: string[];
  followUp: string;
  coordinatedBy: string;
}

export interface WorkflowState {
  id: string;
  symptoms: string;
  status: 'pending' | 'routing' | 'processing' | 'aggregating' | 'completed' | 'failed';
  agents: Record<AgentId, AgentState>;
  routingEvents: RoutingEvent[];
  contextCells: ContextCell[];
  steps: WorkflowStep[];
  carePlan?: CarePlan;
  createdAt: string;
  updatedAt: string;
}

export const AGENT_IDENTITIES: Record<AgentId, AgentIdentity> = {
  coordinator: {
    id: 'coordinator',
    name: 'Nova',
    emoji: '🧠',
    role: 'Coordinator Agent',
    tagline: 'Connecting the right experts...',
    organization: 'CareMesh Central',
  },
  doctor: {
    id: 'doctor',
    name: 'Dr. Pulse',
    emoji: '👨‍⚕️',
    role: 'Doctor Agent',
    tagline: 'Reviewing your symptoms...',
    organization: 'Pulse Medical Group',
  },
  hospital: {
    id: 'hospital',
    name: 'Atlas',
    emoji: '🏥',
    role: 'Hospital Finder Agent',
    tagline: 'Looking for the best care nearby...',
    organization: 'Atlas Health Network',
  },
  pharmacy: {
    id: 'pharmacy',
    name: 'Medi',
    emoji: '💊',
    role: 'Pharmacy Assistant Agent',
    tagline: 'Preparing medication guidance...',
    organization: 'MediCare Pharmacy Co-op',
  },
};
