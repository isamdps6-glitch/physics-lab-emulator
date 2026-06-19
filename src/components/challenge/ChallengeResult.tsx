import { motion } from 'framer-motion';
import { useChallengeStore } from '../../stores/challengeStore';

function grade(score: number): { label: string; color: string } {
  if (score >= 95) return { label: 'S', color: '#fbbf24' };
  if (score >= 80) return { label: 'A', color: '#34d399' };
  if (score >= 60) return { label: 'B', color: '#60a5fa' };
  if (score >= 40) return { label: 'C', color: '#a78bfa' };
  return             { label: 'D', color: '#f87171' };
}

export function ChallengeResult() {
  const { phase, activeChallenge, prediction, actual, score, reset } = useChallengeStore();

  if (phase !== 'result' || !activeChallenge || actual === null || score === null) return null;

  const { label, color } = grade(score);
  const pctOff = prediction !== null
    ? Math.abs(((actual - prediction) / (actual || 1)) * 100).toFixed(1)
    : '—';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-slate-900 border border-slate-700 rounded-2xl overflow-hidden"
    >
      {/* Accent bar */}
      <div className="h-1 w-full" style={{ background: color }} />

      <div className="p-5 space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">
              Challenge Result
            </div>
            <h3 className="text-base font-bold text-white">{activeChallenge.title}</h3>
          </div>
          {/* Grade badge */}
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl font-black border-2"
            style={{ color, borderColor: color, background: `${color}15` }}
          >
            {label}
          </div>
        </div>

        {/* Score bar */}
        <div>
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-slate-400">Accuracy</span>
            <span className="font-bold" style={{ color }}>{score}%</span>
          </div>
          <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ background: color }}
              initial={{ width: 0 }}
              animate={{ width: `${score}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            />
          </div>
        </div>

        {/* Comparison */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-slate-800 rounded-xl p-3 text-center">
            <div className="text-[10px] text-slate-500 mb-1">Your Prediction</div>
            <div className="font-mono text-sm font-bold text-white">
              {prediction?.toFixed(3)} <span className="text-slate-500 text-[10px]">{activeChallenge.targetUnit}</span>
            </div>
          </div>
          <div className="bg-slate-800 rounded-xl p-3 text-center">
            <div className="text-[10px] text-slate-500 mb-1">Actual Value</div>
            <div className="font-mono text-sm font-bold text-white">
              {actual.toFixed(3)} <span className="text-slate-500 text-[10px]">{activeChallenge.targetUnit}</span>
            </div>
          </div>
          <div className="bg-slate-800 rounded-xl p-3 text-center">
            <div className="text-[10px] text-slate-500 mb-1">Error</div>
            <div className="font-mono text-sm font-bold" style={{ color: parseFloat(pctOff) < 5 ? '#34d399' : '#f87171' }}>
              {pctOff}%
            </div>
          </div>
        </div>

        {/* Grade message */}
        <p className="text-xs text-slate-400 leading-relaxed">
          {score >= 95 && 'Perfect! You clearly understand the physics deeply.'}
          {score >= 80 && score < 95 && 'Excellent work — very close prediction!'}
          {score >= 60 && score < 80 && 'Good job! Review the formula to refine your estimate.'}
          {score >= 40 && score < 60 && 'Not bad for a start. Try using the hint formula next time.'}
          {score < 40 && "Don't worry — physics intuition improves with practice. Check the formulas page!"}
        </p>

        <button
          onClick={reset}
          className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold transition-colors"
        >
          ↺ Try Another Challenge
        </button>
      </div>
    </motion.div>
  );
}
