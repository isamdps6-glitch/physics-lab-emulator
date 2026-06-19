import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Challenge } from '../../data/challenges';

interface Props {
  challenge: Challenge | null;
  onStart: (prediction: number) => void;
  onClose: () => void;
}

const DIFF_COLOR: Record<string, string> = {
  Easy:   'text-green-400 bg-green-400/10 border-green-400/25',
  Medium: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/25',
  Hard:   'text-red-400 bg-red-400/10 border-red-400/25',
};

export function ChallengeModal({ challenge, onStart, onClose }: Props) {
  const [value, setValue]   = useState('');
  const [hint,  showHint]   = useState(false);
  const [error, setError]   = useState('');

  const handleStart = () => {
    const n = parseFloat(value);
    if (isNaN(n)) { setError('Enter a valid number.'); return; }
    onStart(n);
  };

  return (
    <AnimatePresence>
      {challenge && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            className="fixed z-50 inset-0 flex items-center justify-center p-4"
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.92, opacity: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 360 }}
          >
            <div
              className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="px-6 pt-6 pb-4 border-b border-slate-800">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${DIFF_COLOR[challenge.difficulty]}`}>
                        {challenge.difficulty}
                      </span>
                      <span className="text-xs text-slate-500 capitalize">{challenge.lab}</span>
                    </div>
                    <h2 className="text-lg font-bold text-white">{challenge.title}</h2>
                  </div>
                  <button
                    onClick={onClose}
                    className="text-slate-500 hover:text-white text-xl leading-none mt-1 transition-colors"
                  >
                    ×
                  </button>
                </div>
              </div>

              <div className="px-6 py-5 space-y-5">
                {/* Description */}
                <p className="text-sm text-slate-300 leading-relaxed">{challenge.description}</p>

                {/* Preset params */}
                <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-4">
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">
                    Preset Parameters
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(challenge.params).map(([k, v]) => (
                      <div key={k} className="text-xs">
                        <span className="text-slate-500">{k}: </span>
                        <span className="font-mono font-bold text-slate-200">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Prediction input */}
                <div>
                  <label className="block text-sm font-semibold text-white mb-2">
                    Your Prediction — {challenge.targetLabel}
                    <span className="text-slate-500 font-normal ml-1">({challenge.targetUnit})</span>
                  </label>
                  <input
                    type="number"
                    value={value}
                    onChange={(e) => { setValue(e.target.value); setError(''); }}
                    onKeyDown={(e) => e.key === 'Enter' && handleStart()}
                    placeholder={`Enter your predicted ${challenge.targetLabel}…`}
                    className="w-full bg-slate-800 border border-slate-700 focus:border-blue-500 outline-none text-white placeholder-slate-600 rounded-xl px-4 py-3 text-sm font-mono transition-colors"
                    autoFocus
                  />
                  {error && <p className="text-xs text-red-400 mt-1.5">{error}</p>}
                </div>

                {/* Hint */}
                <div>
                  <button
                    onClick={() => showHint((v) => !v)}
                    className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    {hint ? '▲ Hide hint' : '▼ Show hint'}
                  </button>
                  <AnimatePresence>
                    {hint && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <p className="mt-2 text-xs text-slate-400 bg-blue-500/8 border border-blue-500/20 rounded-lg px-3 py-2 leading-relaxed">
                          💡 {challenge.hint}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Footer */}
              <div className="px-6 pb-6 flex gap-3">
                <button
                  onClick={onClose}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleStart}
                  disabled={!value.trim()}
                  className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white text-sm font-semibold transition-colors"
                >
                  ▶ Run Challenge
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
