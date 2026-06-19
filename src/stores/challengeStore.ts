import { create } from 'zustand';
import type { Challenge } from '../data/challenges';

export interface ChallengeRecord {
  id: string;
  challengeId: string;
  lab: string;
  title: string;
  prediction: number;
  actual: number;
  score: number;
  timestamp: number;
}

export type ChallengePhase = 'idle' | 'predicting' | 'running' | 'result';

interface ChallengeStore {
  phase: ChallengePhase;
  activeChallenge: Challenge | null;
  prediction: number | null;
  actual: number | null;
  score: number | null;
  records: ChallengeRecord[];

  openPrediction: (challenge: Challenge) => void;
  begin: (prediction: number) => void;
  complete: (actual: number) => void;
  reset: () => void;
  bestScore: (challengeId: string) => number | null;
}

const STORAGE_KEY = 'physics-lab-v3-challenges';

function loadRecords(): ChallengeRecord[] {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]'); }
  catch { return []; }
}
function saveRecords(r: ChallengeRecord[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(r));
}

export const useChallengeStore = create<ChallengeStore>((set, get) => ({
  phase: 'idle',
  activeChallenge: null,
  prediction: null,
  actual: null,
  score: null,
  records: loadRecords(),

  openPrediction: (challenge) => set({
    phase: 'predicting',
    activeChallenge: challenge,
    prediction: null,
    actual: null,
    score: null,
  }),

  begin: (prediction) => set({ phase: 'running', prediction }),

  complete: (actual) => set((s) => {
    if (!s.activeChallenge || s.prediction === null) return s;
    const pct   = Math.abs((actual - s.prediction) / (actual || 1)) * 100;
    const score = Math.max(0, Math.round(100 - pct));
    const rec: ChallengeRecord = {
      id:          crypto.randomUUID(),
      challengeId: s.activeChallenge.id,
      lab:         s.activeChallenge.lab,
      title:       s.activeChallenge.title,
      prediction:  s.prediction,
      actual,
      score,
      timestamp:   Date.now(),
    };
    const next = [rec, ...s.records].slice(0, 200);
    saveRecords(next);
    return { phase: 'result', actual, score, records: next };
  }),

  reset: () => set({ phase: 'idle', activeChallenge: null, prediction: null, actual: null, score: null }),

  bestScore: (challengeId) => {
    const hits = get().records.filter((r) => r.challengeId === challengeId);
    return hits.length ? Math.max(...hits.map((r) => r.score)) : null;
  },
}));
