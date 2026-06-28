import { motion } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { AgentNetwork } from './components/AgentNetwork';
import { BackgroundParticles } from './components/BackgroundParticles';
import { CarePlanResult } from './components/CarePlanResult';
import { SymptomForm } from './components/SymptomForm';
import { WorkflowTimeline } from './components/WorkflowTimeline';
import { useAicooStatus, useWorkflow } from './hooks/useWorkflow';
import { AgentId, AgentState } from './types';

const DEFAULT_AGENTS: Record<AgentId, AgentState> = {
  coordinator: { id: 'coordinator', status: 'idle', message: 'Ready to coordinate care' },
  doctor: { id: 'doctor', status: 'idle', message: 'Standing by' },
  hospital: { id: 'hospital', status: 'idle', message: 'Standing by' },
  pharmacy: { id: 'pharmacy', status: 'idle', message: 'Standing by' },
};

export default function App() {
  const { workflow, loading, error, submitSymptoms, listen, reset } = useWorkflow();
  const aicooStatus = useAicooStatus();
  const unsubscribeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => unsubscribeRef.current?.();
  }, []);

  const handleSubmit = async (symptoms: string) => {
    unsubscribeRef.current?.();
    const workflowId = await submitSymptoms(symptoms);
    unsubscribeRef.current = listen(workflowId);
  };

  const agents = workflow?.agents ?? DEFAULT_AGENTS;
  const isRunning = workflow && workflow.status !== 'completed' && workflow.status !== 'failed';

  return (
    <div className="relative min-h-screen">
      <BackgroundParticles />

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:py-12">
        <motion.header
          className="text-center mb-10"
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs text-slate-300 mb-5">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-400 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-teal-400" />
            </span>
            AICOO Hackathon Demo
            {aicooStatus && (
              <span className="text-slate-500">
                · {aicooStatus.registeredAgents} agents · {aicooStatus.mode} mode
              </span>
            )}
          </div>

          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-3">
            <span className="gradient-text">CareMesh AI</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Multi-agent healthcare coordination powered by{' '}
            <span className="text-teal-300 font-medium">Aicoo</span>.
            Nova routes your request across independent organizations — watch the network come alive.
          </p>
        </motion.header>

        <div className="grid gap-6 xl:grid-cols-12">
          {/* Agent Network */}
          <motion.section
            className="xl:col-span-7 glass-strong rounded-3xl overflow-hidden"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
          >
            <div className="flex items-center justify-between px-5 sm:px-6 pt-5 pb-1">
              <div>
                <h2 className="text-base font-semibold text-white">Agent Network</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Powered by <span className="text-teal-400">Aicoo</span> coordination layer
                </p>
              </div>
              {workflow ? (
                <span className="rounded-full bg-white/5 border border-white/10 px-3 py-1 text-[11px] text-slate-300 capitalize">
                  {workflow.status}
                </span>
              ) : (
                <span className="rounded-full bg-teal-500/10 border border-teal-400/20 px-3 py-1 text-[11px] text-teal-300">
                  Ready
                </span>
              )}
            </div>

            <div className="px-3 sm:px-4 pb-4">
              <AgentNetwork
                agents={agents}
                routingEvents={workflow?.routingEvents ?? []}
                workflowStatus={workflow?.status}
              />
            </div>
          </motion.section>

          {/* Sidebar */}
          <div className="xl:col-span-5 space-y-4">
            {!workflow?.carePlan ? (
              <SymptomForm
                onSubmit={handleSubmit}
                loading={loading || !!isRunning}
                disabled={!!isRunning}
              />
            ) : (
              <CarePlanResult carePlan={workflow.carePlan} onReset={reset} />
            )}

            {workflow && <WorkflowTimeline steps={workflow.steps} />}

            {error && (
              <div className="rounded-xl bg-red-500/10 border border-red-400/30 p-3 text-sm text-red-200">
                {error}
              </div>
            )}

            <div className="glass rounded-2xl p-4">
              <p className="text-xs font-semibold text-slate-300 mb-2">How it works</p>
              <ol className="space-y-2 text-[11px] text-slate-400">
                <li className="flex gap-2">
                  <span className="text-teal-400 font-bold">1</span>
                  You submit symptoms to Nova (Coordinator)
                </li>
                <li className="flex gap-2">
                  <span className="text-teal-400 font-bold">2</span>
                  Aicoo routes scoped context to each specialist agent
                </li>
                <li className="flex gap-2">
                  <span className="text-teal-400 font-bold">3</span>
                  Agents respond across 3 organizations
                </li>
                <li className="flex gap-2">
                  <span className="text-teal-400 font-bold">4</span>
                  Nova assembles your unified care plan
                </li>
              </ol>
            </div>
          </div>
        </div>

        <footer className="mt-12 text-center text-[11px] text-slate-600">
          CareMesh AI · Aicoo multi-agent orchestration demo · Not a medical chatbot
        </footer>
      </div>
    </div>
  );
}
