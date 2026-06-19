import { motion } from 'framer-motion';
import { formulaGroups } from '../data/formulas';

const ACCENTS: Record<string, string> = {
  blue:   '#3b82f6',
  cyan:   '#06b6d4',
  purple: '#a78bfa',
};

export function FormulasPage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="space-y-8"
    >
      <div>
        <h1 className="text-xl font-bold text-white">Formula Reference</h1>
        <p className="text-sm text-slate-400 mt-1">
          Key equations for all three simulators.
        </p>
      </div>

      {formulaGroups.map((group, gi) => {
        const hex = ACCENTS[group.accent] ?? '#3b82f6';
        return (
          <motion.div
            key={group.topic}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: gi * 0.08 }}
          >
            {/* Group header */}
            <div className="flex items-center gap-3 mb-4">
              <div
                className="w-8 h-8 rounded-lg text-base flex items-center justify-center"
                style={{ background: hex + '18', color: hex }}
              >
                {group.icon}
              </div>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                {group.topic}
              </h2>
              <div className="flex-1 h-px bg-slate-800" />
            </div>

            {/* Formula cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {group.formulas.map((f) => (
                <div
                  key={f.name}
                  className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3"
                >
                  <div className="text-xs font-semibold text-slate-400">{f.name}</div>

                  <div
                    className="font-mono text-[13px] font-bold px-3 py-2 rounded-lg border-l-2"
                    style={{
                      color: hex,
                      background: hex + '10',
                      borderLeftColor: hex,
                    }}
                  >
                    {f.expr}
                  </div>

                  <p className="text-xs text-slate-500 leading-relaxed">{f.desc}</p>

                  {f.vars && f.vars.length > 0 && (
                    <div className="space-y-1 pt-1 border-t border-slate-800">
                      {f.vars.map((v) => (
                        <div key={v.s} className="flex gap-2 text-[11px]">
                          <span className="font-mono w-5 shrink-0" style={{ color: hex }}>
                            {v.s}
                          </span>
                          <span className="text-slate-500">{v.m}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
