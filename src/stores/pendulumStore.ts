import { create } from 'zustand';
import { rk4Step } from '../physics/pendulum';
import type { PendulumState } from '../types';

interface PendulumStore {
  length: number;
  initAngle: number; // degrees
  gravity: number;
  damping: number;
  isRunning: boolean;
  physState: PendulumState;
  setLength: (v: number) => void;
  setInitAngle: (v: number) => void;
  setGravity: (v: number) => void;
  setDamping: (v: number) => void;
  setRunning: (v: boolean) => void;
  step: (dt: number) => void;
  reset: () => void;
}

const DEF = { length: 1.0, initAngle: 30, gravity: 9.8, damping: 0.05 };

export const usePendulumStore = create<PendulumStore>((set, get) => ({
  ...DEF,
  isRunning: false,
  physState: { theta: DEF.initAngle * (Math.PI / 180), omega: 0 },

  setLength:    (v) => { set({ length: v });    get().reset(); },
  setInitAngle: (v) => { set({ initAngle: v }); get().reset(); },
  setGravity:   (v) => { set({ gravity: v });   get().reset(); },
  setDamping:   (v) => { set({ damping: v });   get().reset(); },
  setRunning:   (v) => set({ isRunning: v }),

  step: (dt) => set((s) => {
    if (!s.isRunning) return s;
    // Sub-step for accuracy
    let st = s.physState;
    const sub = 4;
    for (let i = 0; i < sub; i++) st = rk4Step(st, s.length, s.gravity, s.damping, dt / sub);
    return { physState: st };
  }),

  reset: () => set((s) => ({
    isRunning: false,
    physState: { theta: s.initAngle * (Math.PI / 180), omega: 0 },
  })),
}));
