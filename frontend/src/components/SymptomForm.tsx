import { motion } from 'framer-motion';
import { FormEvent, useState } from 'react';

const DEMO_SYMPTOMS = [
  'Persistent cough and mild fever for 3 days',
  'Fatigue and headaches after long work hours',
  'Seasonal allergies with congestion',
];

interface SymptomFormProps {
  onSubmit: (symptoms: string) => void;
  loading: boolean;
  disabled?: boolean;
}

export function SymptomForm({ onSubmit, loading, disabled }: SymptomFormProps) {
  const [symptoms, setSymptoms] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (symptoms.trim()) onSubmit(symptoms.trim());
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      className="glass-strong rounded-2xl p-5 sm:p-6 space-y-4"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div>
        <label htmlFor="symptoms" className="block text-sm font-medium text-slate-200 mb-2">
          Describe your symptoms
        </label>
        <textarea
          id="symptoms"
          value={symptoms}
          onChange={(e) => setSymptoms(e.target.value)}
          placeholder="e.g. I've had a cough and mild fever for 3 days..."
          rows={3}
          disabled={loading || disabled}
          className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-400/50 resize-none disabled:opacity-50"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {DEMO_SYMPTOMS.map((demo) => (
          <button
            key={demo}
            type="button"
            disabled={loading || disabled}
            onClick={() => setSymptoms(demo)}
            className="rounded-full bg-white/5 border border-white/10 px-3 py-1 text-[11px] text-slate-300 hover:bg-white/10 transition disabled:opacity-50"
          >
            {demo.slice(0, 35)}...
          </button>
        ))}
      </div>

      <motion.button
        type="submit"
        disabled={!symptoms.trim() || loading || disabled}
        className="w-full rounded-xl bg-gradient-to-r from-teal-500 to-indigo-500 py-3 text-sm font-semibold text-white shadow-lg shadow-teal-500/20 disabled:opacity-40 disabled:cursor-not-allowed"
        whileHover={{ scale: disabled || loading ? 1 : 1.02 }}
        whileTap={{ scale: disabled || loading ? 1 : 0.98 }}
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <motion.span
              className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white"
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            />
            Nova is coordinating via Aicoo...
          </span>
        ) : (
          'Start Care Coordination →'
        )}
      </motion.button>
    </motion.form>
  );
}
