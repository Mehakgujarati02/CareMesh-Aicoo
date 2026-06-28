import { motion } from 'framer-motion';
import { CarePlan } from '../types';

interface CarePlanResultProps {
  carePlan: CarePlan;
  onReset: () => void;
}

export function CarePlanResult({ carePlan, onReset }: CarePlanResultProps) {
  return (
    <motion.div
      className="glass-strong rounded-2xl p-5 sm:p-6 space-y-4 border border-emerald-400/20"
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 200, damping: 25 }}
    >
      <div className="flex items-center gap-3">
        <motion.span
          className="text-3xl"
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ duration: 0.6 }}
        >
          ✨
        </motion.span>
        <div>
          <h3 className="text-lg font-bold gradient-text">Your Coordinated Care Plan</h3>
          <p className="text-xs text-slate-400">{carePlan.coordinatedBy}</p>
        </div>
      </div>

      <p className="text-sm text-slate-300">{carePlan.summary}</p>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-white/5 p-3 border border-white/10">
          <p className="text-[10px] uppercase tracking-wider text-teal-400 mb-1">👨‍⚕️ Diagnosis</p>
          <p className="text-sm text-white">{carePlan.diagnosis}</p>
        </div>

        <div className="rounded-xl bg-white/5 p-3 border border-white/10">
          <p className="text-[10px] uppercase tracking-wider text-teal-400 mb-1">🏥 Hospital</p>
          <p className="text-sm text-white font-medium">{carePlan.hospital.name}</p>
          <p className="text-xs text-slate-400">
            {carePlan.hospital.distance} · Insurance{' '}
            {carePlan.hospital.insuranceAccepted ? '✓ Accepted' : '✗ Not verified'}
          </p>
          <p className="text-xs text-teal-300 mt-1">Lab: {carePlan.hospital.labAppointment}</p>
        </div>

        <div className="rounded-xl bg-white/5 p-3 border border-white/10 sm:col-span-2">
          <p className="text-[10px] uppercase tracking-wider text-teal-400 mb-1">💊 Medications</p>
          <ul className="space-y-1">
            {carePlan.medications.map((med) => (
              <li key={med} className="text-sm text-slate-200 flex items-center gap-2">
                <span className="h-1 w-1 rounded-full bg-teal-400" />
                {med}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl bg-indigo-500/10 p-3 border border-indigo-400/20 sm:col-span-2">
          <p className="text-[10px] uppercase tracking-wider text-indigo-300 mb-1">📅 Follow-up</p>
          <p className="text-sm text-slate-200">{carePlan.followUp}</p>
        </div>
      </div>

      <button
        onClick={onReset}
        className="w-full rounded-xl bg-white/5 border border-white/10 py-2.5 text-sm text-slate-300 hover:bg-white/10 transition"
      >
        Start New Coordination
      </button>
    </motion.div>
  );
}
