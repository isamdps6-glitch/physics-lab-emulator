import { create } from 'zustand';

interface SpringStore {
  mass: number;
  k: number;
  x0: number;
  b: number;
  isRunning: boolean;
  elapsed: number;
  setMass: (v: number) => void;
  setK: (v: number) => void;
  setX0: (v: number) => void;
  setB: (v: number) => void;
  setRunning: (v: boolean) => void;
  advance: (dt: number) => void;
  reset: () => void;
}

export const useSpringStore = create<SpringStore>((set) => ({
  mass: 1.0, k: 10, x0: 0.5, b: 0.5,
  isRunning: false, elapsed: 0,

  setMass: (v) => set({ mass: v, elapsed: 0, isRunning: false }),
  setK:    (v) => set({ k: v,    elapsed: 0, isRunning: false }),
  setX0:   (v) => set({ x0: v,   elapsed: 0, isRunning: false }),
  setB:    (v) => set({ b: v,    elapsed: 0, isRunning: false }),
  setRunning: (v) => set({ isRunning: v }),

  advance: (dt) => set((s) => {
    if (!s.isRunning) return s;
    return { elapsed: s.elapsed + dt };
  }),

  reset: () => set({ isRunning: false, elapsed: 0 }),
}));
