import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { challengesByLab, type Challenge } from '../data/challenges';
import { useChallengeStore } from '../stores/challengeStore';
import { ChallengeModal } from '../components/challenge/ChallengeModal';

const LAB_SECTIONS: { key: keyof typeof challengesByLab; label: string; icon: string; path: string; accentHex: string }[] = [
  { key: 'projectile', label: 'Projectile Motion', icon: '↗', path: '/projectile', accentHex: '#3b82f6' },
  { key: 'pendulum',   label: 'Pendulum',           icon: '◌', path: '/pendulum',   accentHex: '#06b6d4' },
  { key: 'spring',     label: 'Spring Oscillation', icon: '⌀', path: '/spring',     accentHex: '#a78bfa' },
];

const DIFF_STYLE: Record<string, string> = {
  Easy:   'text-green-400  bg-green-400/10  border-green-400/25',
  Medium: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/25',
  Hard:   'text-red-400    bg-red-400/10    border-red-400/25',
};

export function ChallengePage() {
  const [selected, setSelected] = useState<Challenge | null>(null);
  const { openPrediction, begin, bestScore } = useChallengeStore();
  const navigate = useNavigate();

  const handleStart = (prediction: number) => {
    if (!selected) return;
    begin(prediction);
    setSelected(null);
    const section = LAB_SECTIONS.find((s) => s.key === selected.lab);
    if (section) navigate(section.path);
  };

  const handleOpen = (c: Challenge) => {
    openPrediction(c);
    setSelected(c);
  };

  return (
    <div>
      {/* Page header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-2xl font-black text-white tracking-tight mb-1">Challenge Mode</h1>
        <p className="text-slate-400 text-sm">
          Predict the outcome before running the simulation. Compare your guess to the actual result and earn a score.
        </p>
      </motion.div>

      {/* Lab sections */}
      <div className="space-y-10">
        {LAB_SECTIONS.map(({ key, label, icon, accentHex }, si) => (
          <motion.section
            key={key}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: si * 0.08 }}
          >
            {/* Section header */}
            <div className="flex items-center gap-2 mb-4">
              <span
                className="w-7 h-7 rounded-lg grid place-items-center text-sm font-bold shrink-0"
                style={{ background: accentHex + '20', color: accentHex }}
              >
                {icon}
              </span>
              <h2 className="text-base font-bold text-white">{label}</h2>
              <div className="flex-1 h-px bg-slate-800 ml-2" />
            </div>

            {/* Challenge cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {challengesByLab[key].map((c) => {
                const best = bestScore(c.id);
                return (
                  <motion.button
                    key={c.id}
                    onClick={() => handleOpen(c)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="text-left bg-slate-900 border border-slate-800 hover:border-slate-600 rounded-2xl p-4 flex flex-col gap-3 transition-colors group"
                  >
                    {/* Top row */}
                    <div className="flex items-start justify-between gap-2">
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${DIFF_STYLE[c.difficulty]}`}>
                        {c.difficulty}
                      </span>
                      {best !== null && (
                        <span
                          className="text-[11px] font-bold px-2 py-0.5 rounded-full"
                          style={{ background: accentHex + '20', color: accentHex }}
                        >
                          Best: {best}%
                        </span>
                      )}
                    </div>

                    {/* Title */}
                    <div>
                      <h3 className="font-bold text-white text-sm mb-1 group-hover:text-blue-300 transition-colors">
                        {c.title}
                      </h3>
                      <p className="text-[12px] text-slate-500 leading-relaxed line-clamp-2">
                        {c.description}
                      </p>
                    </div>

                    {/* Target */}
                    <div
                      className="text-[11px] font-semibold px-2.5 py-1 rounded-lg w-fit"
                      style={{ background: accentHex + '15', color: accentHex }}
                    >
                      Predict: {c.targetLabel} ({c.targetUnit || 'dimensionless'})
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </motion.section>
        ))}
      </div>

      {/* Modal */}
      <ChallengeModal
        challenge={selected}
        onStart={handleStart}
        onClose={() => { setSelected(null); useChallengeStore.getState().reset(); }}
      />
    </div>
  );
}
