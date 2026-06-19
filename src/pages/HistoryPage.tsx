import { motion } from 'framer-motion';
import { useHistoryStore } from '../stores/historyStore';
import { Link } from 'react-router-dom';

const LAB_ACCENT: Record<string, string> = {
  projectile: '#3b82f6',
  pendulum:   '#06b6d4',
  spring:     '#a78bfa',
};

const LAB_ICON: Record<string, string> = {
  projectile: '↗',
  pendulum:   '◌',
  spring:     '⌀',
};

function fmt(ts: number): string {
  return new Date(ts).toLocaleString(undefined, {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

export function HistoryPage() {
  const { records, remove, clear } = useHistoryStore();

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">Experiment History</h1>
          <p className="text-sm text-slate-400 mt-1">
            {records.length} saved experiment{records.length !== 1 ? 's' : ''} · persisted in localStorage
          </p>
        </div>
        {records.length > 0 && (
          <button
            onClick={() => { if (confirm('Clear all saved experiments?')) clear(); }}
            className="px-3 py-1.5 rounded-lg border border-slate-700 text-xs text-slate-400 hover:text-red-400 hover:border-red-500/40 transition-colors"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Empty state */}
      {records.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 text-center space-y-4">
          <div className="text-4xl opacity-20">⊙</div>
          <p className="text-slate-400 text-sm">No experiments saved yet.</p>
          <p className="text-slate-600 text-xs">
            Open a simulator and click <strong className="text-slate-500">Save to History</strong>.
          </p>
          <Link
            to="/"
            className="mt-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors"
          >
            Go to Dashboard →
          </Link>
        </div>
      )}

      {/* Record list */}
      {records.length > 0 && (
        <div className="space-y-3">
          {records.map((r, i) => {
            const hex  = LAB_ACCENT[r.lab] ?? '#64748b';
            const icon = LAB_ICON[r.lab]   ?? '⊙';
            return (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="bg-slate-900 border border-slate-800 rounded-xl p-4"
              >
                <div className="flex items-start gap-3">
                  {/* Lab icon */}
                  <div
                    className="w-9 h-9 rounded-lg shrink-0 flex items-center justify-center text-sm mt-0.5"
                    style={{ background: hex + '18', color: hex }}
                  >
                    {icon}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="capitalize text-xs font-semibold" style={{ color: hex }}>
                        {r.lab}
                      </span>
                      <span className="text-xs text-slate-600 shrink-0">{fmt(r.timestamp)}</span>
                    </div>

                    <p className="font-mono text-xs text-slate-300 truncate">{r.label}</p>

                    {/* Results */}
                    <div className="flex flex-wrap gap-3 pt-1">
                      {Object.entries(r.results).map(([k, v]) => (
                        <div key={k} className="text-[11px]">
                          <span className="text-slate-600">{k}: </span>
                          <span className="font-mono font-semibold text-slate-300">{v}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Delete */}
                  <button
                    onClick={() => remove(r.id)}
                    className="text-slate-700 hover:text-red-400 text-lg leading-none transition-colors shrink-0 mt-0.5"
                    title="Delete"
                  >
                    ×
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
