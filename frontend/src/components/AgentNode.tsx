import { motion } from 'framer-motion';
import {
  AgentId,
  AgentState,
  AGENT_ACCENT,
  AGENT_IDENTITIES,
  STATUS_COLORS,
  STATUS_LABELS,
} from '../types';

interface AgentNodeProps {
  agentId: AgentId;
  state: AgentState;
  variant?: 'center' | 'satellite';
  activeRoute?: boolean;
  contextPreview?: string;
}

export function AgentNode({
  agentId,
  state,
  variant = 'satellite',
  activeRoute,
  contextPreview,
}: AgentNodeProps) {
  const identity = AGENT_IDENTITIES[agentId];
  const isCenter = variant === 'center';
  const isActive = state.status === 'processing' || activeRoute;
  const accent = AGENT_ACCENT[agentId];
  const displayMessage =
    state.status === 'idle' ? identity.tagline : state.message;

  return (
    <motion.div
      className="relative w-full max-w-[200px] mx-auto"
      initial={{ scale: 0.85, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
    >
      {isActive && (
        <motion.div
          className={`absolute -inset-3 rounded-3xl blur-2xl bg-gradient-to-br ${accent.glow}`}
          animate={{ opacity: [0.3, 0.7, 0.3] }}
          transition={{ duration: 2.2, repeat: Infinity }}
        />
      )}

      <div
        className={`agent-card relative overflow-hidden rounded-2xl bg-gradient-to-br ${accent.card} ring-1 backdrop-blur-xl ${
          isCenter ? 'p-5 shadow-2xl shadow-indigo-500/10' : 'p-4 shadow-lg'
        }`}
      >
        <div className="absolute inset-0 bg-slate-900/40" />

        <div className="relative flex flex-col items-center text-center gap-2">
          <div
            className={`flex items-center justify-center rounded-2xl bg-white/10 ${
              isCenter ? 'h-16 w-16 text-4xl' : 'h-12 w-12 text-2xl'
            }`}
          >
            <motion.span
              animate={state.status === 'processing' ? { y: [0, -3, 0] } : {}}
              transition={{ duration: 1.8, repeat: Infinity }}
            >
              {identity.emoji}
            </motion.span>
          </div>

          <div className="space-y-0.5">
            <h3 className={`font-semibold text-white ${isCenter ? 'text-lg' : 'text-sm'}`}>
              {identity.name}
            </h3>
            <p className="text-[11px] text-slate-400">{identity.role}</p>
            <p className="text-[10px] text-slate-500">{identity.organization}</p>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${STATUS_COLORS[state.status]}`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                state.status === 'processing'
                  ? 'bg-amber-400 animate-pulse'
                  : state.status === 'completed'
                    ? 'bg-emerald-400'
                    : 'bg-slate-400'
              }`}
            />
            {STATUS_LABELS[state.status]}
          </span>

          <p
            className={`text-[11px] leading-snug text-slate-300 ${
              isCenter ? 'min-h-[2.5rem]' : 'min-h-[2rem]'
            }`}
          >
            {displayMessage}
          </p>

          {contextPreview && state.status === 'processing' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="w-full rounded-lg border border-teal-400/25 bg-teal-500/10 px-2 py-1.5 text-left"
            >
              <p className="text-[9px] font-medium uppercase tracking-wider text-teal-300/80">
                Aicoo context
              </p>
              <p className="text-[10px] text-teal-100/90 line-clamp-2">{contextPreview}</p>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
