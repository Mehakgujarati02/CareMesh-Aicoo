import { motion } from 'framer-motion';
import { AgentNode } from './AgentNode';
import { AgentId, EDGES, NODE_POSITIONS } from '../types';

interface AnimatedEdgeProps {
  from: AgentId;
  to: AgentId;
  active: boolean;
  returning?: boolean;
}

function getPath(from: AgentId, to: AgentId): string {
  const f = NODE_POSITIONS[from];
  const t = NODE_POSITIONS[to];
  const mx = (f.x + t.x) / 2;
  const my = (f.y + t.y) / 2;
  return `M ${f.x} ${f.y} Q ${mx} ${my} ${t.x} ${t.y}`;
}

function AnimatedEdge({ from, to, active, returning }: AnimatedEdgeProps) {
  const path = getPath(from, to);
  const gradientId = `grad-${from}-${to}`;

  return (
    <g>
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#818cf8" stopOpacity={active ? 0.9 : 0.35} />
          <stop offset="50%" stopColor="#2dd4bf" stopOpacity={active ? 1 : 0.45} />
          <stop offset="100%" stopColor="#c084fc" stopOpacity={active ? 0.9 : 0.35} />
        </linearGradient>
      </defs>

      {/* Glow underlay */}
      <path
        d={path}
        fill="none"
        stroke={active ? '#2dd4bf' : '#6366f1'}
        strokeWidth={active ? 4 : 2}
        strokeLinecap="round"
        opacity={active ? 0.25 : 0.08}
        filter="url(#edgeGlow)"
      />

      <path
        d={path}
        fill="none"
        stroke={`url(#${gradientId})`}
        strokeWidth={active ? 2 : 1.4}
        strokeLinecap="round"
        strokeDasharray={active ? 'none' : '4 4'}
        opacity={active ? 1 : 0.55}
      />

      {active &&
        [0, 0.4, 0.8].map((delay, i) => (
          <motion.circle
            key={i}
            r="1.4"
            fill="#5eead4"
            filter="url(#particleGlow)"
            initial={{ offsetDistance: returning ? '100%' : '0%' }}
            animate={{ offsetDistance: returning ? '0%' : '100%' }}
            transition={{
              duration: 2,
              delay: delay * 0.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            style={{
              offsetPath: `path('${path}')`,
              offsetRotate: '0deg',
            }}
          />
        ))}
    </g>
  );
}

interface AgentNetworkProps {
  agents: Record<AgentId, import('../types').AgentState>;
  routingEvents: import('../types').RoutingEvent[];
  workflowStatus?: string;
}

export function AgentNetwork({ agents, routingEvents, workflowStatus }: AgentNetworkProps) {
  const latestRoute = routingEvents[routingEvents.length - 1];
  const isAggregating = workflowStatus === 'aggregating';
  const isCompleted = workflowStatus === 'completed';

  const getEdgeState = (from: AgentId, to: AgentId) => {
    const targetAgent = agents[to];
    const isLatest =
      latestRoute?.from === from && latestRoute?.to === to && targetAgent.status === 'processing';
    const isDone = targetAgent.status === 'completed' || targetAgent.status === 'processing';

    return {
      active: isLatest || (isDone && targetAgent.status === 'processing') || isCompleted,
      returning: isAggregating && from !== 'coordinator' && to === 'coordinator',
    };
  };

  const contextPreviews: Partial<Record<AgentId, string>> = {};
  for (const event of routingEvents) {
    contextPreviews[event.to] = event.message;
  }

  return (
    <div className="network-panel">
      {/* SVG connection layer */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid meet"
        className="network-svg"
        aria-hidden
      >
        <defs>
          <filter id="edgeGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="1.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="particleGlow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="0.6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="orbitGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#14b8a6" />
          </linearGradient>
        </defs>

        <ellipse
          cx="50"
          cy="54"
          rx="32"
          ry="28"
          fill="none"
          stroke="url(#orbitGrad)"
          strokeWidth="0.4"
          strokeDasharray="2 3"
          opacity="0.4"
        />

        {EDGES.map(({ from, to }) => {
          const edge = getEdgeState(from, to);
          return (
            <AnimatedEdge
              key={`${from}-${to}`}
              from={from}
              to={to}
              active={edge.active}
              returning={edge.returning}
            />
          );
        })}

        {isAggregating &&
          EDGES.map(({ from, to }) => (
            <AnimatedEdge key={`return-${to}`} from={to} to={from} active returning />
          ))}
      </svg>

      {/* Grid layout — no overlapping cards */}
      <div className="network-grid">
        <div className="network-cell network-cell--doctor">
          <AgentNode
            agentId="doctor"
            state={agents.doctor}
            activeRoute={latestRoute?.to === 'doctor'}
            contextPreview={contextPreviews.doctor}
          />
        </div>

        <div className="network-cell network-cell--hospital">
          <AgentNode
            agentId="hospital"
            state={agents.hospital}
            activeRoute={latestRoute?.to === 'hospital'}
            contextPreview={contextPreviews.hospital}
          />
        </div>

        <div className="network-cell network-cell--coordinator">
          <AgentNode
            agentId="coordinator"
            state={agents.coordinator}
            variant="center"
            activeRoute={agents.coordinator.status === 'processing'}
          />
        </div>

        <div className="network-cell network-cell--pharmacy">
          <AgentNode
            agentId="pharmacy"
            state={agents.pharmacy}
            activeRoute={latestRoute?.to === 'pharmacy'}
            contextPreview={contextPreviews.pharmacy}
          />
        </div>
      </div>

      {/* Active route banner */}
      {latestRoute && workflowStatus !== 'completed' && (
        <motion.div
          key={latestRoute.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="network-route-banner"
        >
          <span className="text-teal-400">↗</span>
          <span className="truncate">{latestRoute.message}</span>
        </motion.div>
      )}
    </div>
  );
}
