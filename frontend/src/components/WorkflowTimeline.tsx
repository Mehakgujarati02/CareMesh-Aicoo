import { motion } from 'framer-motion';
import { WorkflowStep } from '../types';
import { AGENT_IDENTITIES } from '../types';

interface WorkflowTimelineProps {
  steps: WorkflowStep[];
}

export function WorkflowTimeline({ steps }: WorkflowTimelineProps) {
  if (steps.length === 0) return null;

  return (
    <motion.div
      className="glass rounded-2xl p-4 sm:p-5"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
    >
      <h3 className="text-sm font-semibold text-slate-200 mb-3 flex items-center gap-2">
        <span className="text-teal-400">⚡</span> Live Workflow Timeline
      </h3>
      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
        {steps.map((step, i) => {
          const agent = AGENT_IDENTITIES[step.agentId];
          return (
            <motion.div
              key={step.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-start gap-2 text-xs"
            >
              <span className="text-base leading-none mt-0.5">{agent.emoji}</span>
              <div className="flex-1 min-w-0">
                <p className="text-slate-300 truncate">{step.label}</p>
                <p className="text-[10px] text-slate-500">
                  {new Date(step.timestamp).toLocaleTimeString()}
                </p>
              </div>
              <span
                className={`shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-medium ${
                  step.status === 'completed'
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : step.status === 'processing'
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'bg-slate-500/20 text-slate-400'
                }`}
              >
                {step.status}
              </span>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
