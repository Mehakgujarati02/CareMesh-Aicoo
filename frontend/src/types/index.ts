export type AgentId = 'coordinator' | 'doctor' | 'hospital' | 'pharmacy';
export type AgentStatus = 'idle' | 'processing' | 'completed';

export interface AgentIdentity {
  id: AgentId;
  name: string;
  emoji: string;
  role: string;
  tagline: string;
  organization: string;
  aicooAgentId?: string;
  capabilities?: string[];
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
    role: 'Coordinator',
    tagline: 'Connecting the right experts...',
    organization: 'CareMesh Central',
  },
  doctor: {
    id: 'doctor',
    name: 'Dr. Pulse',
    emoji: '👨‍⚕️',
    role: 'Doctor',
    tagline: 'Reviewing your symptoms...',
    organization: 'Pulse Medical Group',
  },
  hospital: {
    id: 'hospital',
    name: 'Atlas',
    emoji: '🏥',
    role: 'Hospital Finder',
    tagline: 'Finding the best care nearby...',
    organization: 'Atlas Health Network',
  },
  pharmacy: {
    id: 'pharmacy',
    name: 'Medi',
    emoji: '💊',
    role: 'Pharmacy',
    tagline: 'Preparing medication guidance...',
    organization: 'MediCare Pharmacy Co-op',
  },
};

export const STATUS_COLORS: Record<AgentStatus, string> = {
  idle: 'bg-slate-600/50 text-slate-200 border border-slate-500/30',
  processing: 'bg-amber-500/25 text-amber-100 border border-amber-400/40',
  completed: 'bg-emerald-500/25 text-emerald-100 border border-emerald-400/40',
};

export const STATUS_LABELS: Record<AgentStatus, string> = {
  idle: 'Idle',
  processing: 'Processing',
  completed: 'Completed',
};

export interface NodePosition {
  x: number;
  y: number;
}

/** SVG anchor points aligned to the 3×2 grid layout */
export const NODE_POSITIONS: Record<AgentId, NodePosition> = {
  coordinator: { x: 50, y: 54 },
  doctor: { x: 50, y: 14 },
  hospital: { x: 18, y: 86 },
  pharmacy: { x: 82, y: 86 },
};

export const EDGES: Array<{ from: AgentId; to: AgentId }> = [
  { from: 'coordinator', to: 'doctor' },
  { from: 'coordinator', to: 'hospital' },
  { from: 'coordinator', to: 'pharmacy' },
];

export const AGENT_ACCENT: Record<AgentId, { card: string; glow: string }> = {
  coordinator: {
    card: 'from-indigo-500/25 to-violet-600/10 ring-indigo-400/30',
    glow: 'from-indigo-500/40 to-violet-500/20',
  },
  doctor: {
    card: 'from-sky-500/25 to-blue-600/10 ring-sky-400/25',
    glow: 'from-sky-500/40 to-blue-500/20',
  },
  hospital: {
    card: 'from-teal-500/25 to-emerald-600/10 ring-teal-400/25',
    glow: 'from-teal-500/40 to-emerald-500/20',
  },
  pharmacy: {
    card: 'from-rose-500/25 to-pink-600/10 ring-rose-400/25',
    glow: 'from-rose-500/40 to-pink-500/20',
  },
};
