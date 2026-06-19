import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useHistoryStore } from '../stores/historyStore';

const LABS = [
  {
    to: '/projectile',
    name: 'Projectile Motion',
    desc: 'Trajectory simulation with kinematic equations. Adjust velocity, angle, and gravity.',
    icon: '↗',
    hex: '#3b82f6',
    tags: ['Mechanics', 'Kinematics'],
  },
  {
    to: '/pendulum',
    name: 'Pendulum',
    desc: 'Exact nonlinear simulation using Runge-Kutta 4. Includes damping control.',
    icon: '◌',
    hex: '#06b6d4',
    tags: ['Oscillation', 'SHM'],
  },
  {
    to: '/spring',
    name: 'Spring Oscillation',
    desc: 'Damped harmonic oscillator — underdamped, critical, and overdamped regimes.',
    icon: '⌀',
    hex: '#a78bfa',
    tags: ['Oscillation', "Hooke's Law"],
  },
];

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.22, delay, ease: 'easeOut' },
});

export function Dashboard() {
  const records = useHistoryStore((s) => s.records);

  return (
    <div className="space-y-10">
      {/* Hero */}
      <motion.div {...fade()} className="space-y-3">
        <div
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-semibold"
          style={{ background: '#3b82f618', borderColor: '#3b82f630', color: '#93c5fd' }}
        >
          ⚛ Physics Lab AI — Version 2.0
        </div>
        <h1 className="text-3xl font-bold text-white tracking-tight">
          Interactive Physics Simulations
        </h1>
        <p className="text-slate-400 max-w-xl text-sm leading-relaxed">
          Browser-based simulators built on real physics equations. Explore mechanics,
          oscillations, and circuits — no installation required.
        </p>
      </motion.div>

      {/* Stat cards */}
      <motion.div {...fade(0.06)} className="grid grid-cols-3 gap-4 max-w-sm">
        {[
          { v: '3',                          l: 'Simulators'         },
          { v: records.length.toString(),    l: 'Experiments Saved'  },
          { v: '3',                          l: 'Formula Sheets'     },
        ].map((s) => (
          <div
            key={s.l}
            className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-center"
          >
            <div className="text-2xl font-bold text-white">{s.v}</div>
            <div className="text-[11px] text-slate-500 mt-1">{s.l}</div>
          </div>
        ))}
      </motion.div>

      {/* Lab cards */}
      <div>
        <motion.h2 {...fade(0.1)} className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">
          Physics Laboratories
        </motion.h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {LABS.map((lab, i) => (
            <motion.div key={lab.to} {...fade(0.12 + i * 0.07)}>
              <Link
                to={lab.to}
                className="block p-5 rounded-xl border transition-all duration-200 hover:-translate-y-0.5"
                style={{
                  background: `${lab.hex}08`,
                  borderColor: `${lab.hex}25`,
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.borderColor = `${lab.hex}50`)
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.borderColor = `${lab.hex}25`)
                }
              >
                <div className="text-2xl mb-3" style={{ color: lab.hex }}>
                  {lab.icon}
                </div>
                <h3 className="font-semibold text-white text-sm mb-2">{lab.name}</h3>
                <p className="text-xs text-slate-400 leading-relaxed mb-4">{lab.desc}</p>
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {lab.tags.map((t) => (
                    <span
                      key={t}
                      className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-800 text-slate-500"
                    >
                      {t}
                    </span>
                  ))}
                </div>
                <div className="text-xs font-semibold" style={{ color: lab.hex }}>
                  Open Lab →
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Recent experiments */}
      {records.length > 0 && (
        <motion.div {...fade(0.2)}>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest">
              Recent Experiments
            </h2>
            <Link to="/history" className="text-xs text-blue-400 hover:text-blue-300 transition-colors">
              View all →
            </Link>
          </div>
          <div className="space-y-2">
            {records.slice(0, 4).map((r) => (
              <div
                key={r.id}
                className="flex items-center gap-4 px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-sm"
              >
                <span className="text-slate-600 text-xs w-20 shrink-0 capitalize">{r.lab}</span>
                <span className="text-slate-300 font-mono text-xs flex-1 truncate">{r.label}</span>
                <span className="text-slate-600 text-xs shrink-0">
                  {new Date(r.timestamp).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
