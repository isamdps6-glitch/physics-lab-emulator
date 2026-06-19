import { create } from 'zustand';
import { getMockReply } from '../data/tutorResponses';

export interface TutorMessage {
  id: string;
  role: 'user' | 'ai';
  text: string;
  timestamp: number;
}

interface TutorStore {
  isOpen: boolean;
  context: string;
  messages: TutorMessage[];
  isTyping: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
  setContext: (ctx: string) => void;
  sendMessage: (text: string) => void;
  clear: () => void;
}

const WELCOME: TutorMessage = {
  id: 'welcome',
  role: 'ai',
  text: "Hi! I'm your AI Physics Tutor. Ask me anything about the simulations — formulas, concepts, or how to interpret your results. I can see which lab you're working in.",
  timestamp: Date.now(),
};

export const useTutorStore = create<TutorStore>((set, get) => ({
  isOpen: false,
  context: 'general',
  messages: [WELCOME],
  isTyping: false,

  open:   () => set({ isOpen: true }),
  close:  () => set({ isOpen: false }),
  toggle: () => set((s) => ({ isOpen: !s.isOpen })),

  setContext: (ctx) => set({ context: ctx }),

  sendMessage: (text) => {
    const ctx = get().context;
    const reply = getMockReply(text, ctx);

    set((s) => ({
      messages: [
        ...s.messages,
        { id: crypto.randomUUID(), role: 'user', text, timestamp: Date.now() },
      ],
      isTyping: true,
    }));

    setTimeout(() => {
      set((s) => ({
        messages: [
          ...s.messages,
          { id: crypto.randomUUID(), role: 'ai', text: reply, timestamp: Date.now() },
        ],
        isTyping: false,
      }));
    }, 650 + Math.random() * 550);
  },

  clear: () => set({ messages: [WELCOME] }),
}));
