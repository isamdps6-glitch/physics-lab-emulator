import { create } from 'zustand';

interface ProjectileStore {
  v0: number;
  angle: number;
  gravity: number;
  isRunning: boolean;
  elapsed: number;
  setV0: (v: number) => void;
  setAngle: (v: number) => void;
  setGravity: (v: number) => void;
  setRunning: (v: boolean) => void;
  advance: (dt: number, totalTime: number) => void;
  reset: () => void;
}

export const useProjectileStore = create<ProjectileStore>((set) => ({
  v0: 30, angle: 45, gravity: 9.8,
  isRunning: false, elapsed: 0,

  setV0:      (v) => set({ v0: v, elapsed: 0, isRunning: false }),
  setAngle:   (v) => set({ angle: v, elapsed: 0, isRunning: false }),
  setGravity: (v) => set({ gravity: v, elapsed: 0, isRunning: false }),
  setRunning: (v) => set({ isRunning: v }),

  advance: (dt, totalTime) => set((s) => {
    if (!s.isRunning) return s;
    const next = s.elapsed + dt;
    if (next >= totalTime) return { elapsed: totalTime, isRunning: false };
    return { elapsed: next };
  }),

  reset: () => set({ isRunning: false, elapsed: 0 }),
}));
