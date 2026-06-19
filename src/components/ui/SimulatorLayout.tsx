import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface Props {
  title: string;
  subtitle: string;
  icon: string;
  accentHex: string;
  canvasSlot: ReactNode;
  controlsSlot: ReactNode;
  resultsSlot: ReactNode;
  chartSlot?: ReactNode;
}

export function SimulatorLayout({
  title, subtitle, icon, accentHex,
  canvasSlot, controlsSlot, resultsSlot, chartSlot,
}: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="space-y-5"
    >
      {/* Header */}
      <div className="flex items-center gap-4">
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center text-2xl border"
          style={{
            background: `${accentHex}18`,
            borderColor: `${accentHex}30`,
          }}
        >
          {icon}
        </div>
        <div>
          <h1 className="text-xl font-bold text-white">{title}</h1>
          <p className="text-sm text-slate-400">{subtitle}</p>
        </div>
      </div>

      {/* Canvas + Controls */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_288px] gap-5">
        <div className="bg-slate-900/70 border border-slate-800 rounded-xl overflow-hidden">
          <div className="px-4 py-2.5 border-b border-slate-800 text-xs font-semibold uppercase tracking-widest text-slate-600">
            Simulation
          </div>
          {canvasSlot}
        </div>

        <div className="bg-slate-900/70 border border-slate-800 rounded-xl flex flex-col">
          <div className="px-4 py-2.5 border-b border-slate-800 text-xs font-semibold uppercase tracking-widest text-slate-600">
            Parameters
          </div>
          <div className="flex-1 p-4 space-y-5 overflow-y-auto">
            {controlsSlot}
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="bg-slate-900/70 border border-slate-800 rounded-xl">
        <div className="px-4 py-2.5 border-b border-slate-800 text-xs font-semibold uppercase tracking-widest text-slate-600">
          Results
        </div>
        <div className="p-4">{resultsSlot}</div>
      </div>

      {/* Chart */}
      {chartSlot && (
        <div className="bg-slate-900/70 border border-slate-800 rounded-xl">
          <div className="px-4 py-2.5 border-b border-slate-800 text-xs font-semibold uppercase tracking-widest text-slate-600">
            Graph
          </div>
          <div className="p-4">{chartSlot}</div>
        </div>
      )}
    </motion.div>
  );
}
