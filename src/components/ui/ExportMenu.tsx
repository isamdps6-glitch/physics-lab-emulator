import { useState, useRef, useEffect } from 'react';
import { exportToPDF, exportSingleToCSV, printReport } from '../../services/exportService';
import type { ExportData } from '../../services/exportService';

interface Props {
  data: ExportData;
  chartElementId?: string;
}

export function ExportMenu({ data, chartElementId }: Props) {
  const [open, setOpen]       = useState(false);
  const [busy, setBusy]       = useState(false);
  const ref                   = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const handle = async (action: () => Promise<void> | void) => {
    setOpen(false);
    setBusy(true);
    try { await action(); } finally { setBusy(false); }
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        disabled={busy}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white text-xs font-semibold transition-colors disabled:opacity-50"
      >
        {busy ? '…' : '↓ Export'}
        <span className="text-slate-500 text-[10px]">▾</span>
      </button>

      {open && (
        <div className="absolute right-0 top-9 z-50 w-44 bg-slate-900 border border-slate-700 rounded-xl shadow-xl overflow-hidden">
          <button
            onClick={() => handle(() => exportToPDF(data, chartElementId))}
            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs text-slate-300 hover:bg-slate-800 hover:text-white transition-colors text-left"
          >
            <span>📄</span> Export PDF
          </button>
          <button
            onClick={() => handle(() => exportSingleToCSV(data))}
            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs text-slate-300 hover:bg-slate-800 hover:text-white transition-colors text-left"
          >
            <span>📊</span> Export CSV
          </button>
          <div className="border-t border-slate-800" />
          <button
            onClick={() => handle(() => printReport(data))}
            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs text-slate-300 hover:bg-slate-800 hover:text-white transition-colors text-left"
          >
            <span>🖨️</span> Print Report
          </button>
        </div>
      )}
    </div>
  );
}
