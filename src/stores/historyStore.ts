import { create } from 'zustand';
import type { ExperimentRecord } from '../types';

const KEY = 'physics-lab-v2-history';

function load(): ExperimentRecord[] {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '[]'); }
  catch { return []; }
}
function save(r: ExperimentRecord[]) {
  localStorage.setItem(KEY, JSON.stringify(r));
}

interface HistoryStore {
  records: ExperimentRecord[];
  add: (r: Omit<ExperimentRecord, 'id' | 'timestamp'>) => void;
  remove: (id: string) => void;
  clear: () => void;
}

export const useHistoryStore = create<HistoryStore>((set) => ({
  records: load(),

  add: (r) => set((s) => {
    const next = [
      { ...r, id: crypto.randomUUID(), timestamp: Date.now() },
      ...s.records,
    ].slice(0, 50);
    save(next);
    return { records: next };
  }),

  remove: (id) => set((s) => {
    const next = s.records.filter((r) => r.id !== id);
    save(next);
    return { records: next };
  }),

  clear: () => { save([]); set({ records: [] }); },
}));
