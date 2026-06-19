import { useEffect, useRef, useState, KeyboardEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTutorStore } from '../../stores/tutorStore';
import { QUICK_PROMPTS } from '../../data/tutorResponses';

export function TutorPanel() {
  const { isOpen, close, messages, isTyping, sendMessage, clear, context } = useTutorStore();
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const submit = () => {
    const text = input.trim();
    if (!text || isTyping) return;
    setInput('');
    sendMessage(text);
  };

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); }
  };

  const quickPrompts = QUICK_PROMPTS[context] ?? QUICK_PROMPTS['general'];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop (mobile) */}
          <motion.div
            className="fixed inset-0 bg-black/40 z-40 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
          />

          {/* Panel */}
          <motion.aside
            className="fixed top-0 right-0 h-full w-[360px] max-w-[95vw] z-50 flex flex-col bg-slate-900 border-l border-slate-800 shadow-2xl"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-violet-600 grid place-items-center text-base shadow-lg shadow-violet-600/30">
                  ✦
                </div>
                <div>
                  <div className="text-sm font-bold text-white leading-tight">AI Physics Tutor</div>
                  <div className="text-[10px] text-slate-500 capitalize">
                    Context: {context === 'general' ? 'General' : context + ' lab'}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={clear}
                  title="Clear chat"
                  className="p-1.5 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition-colors text-xs"
                >
                  ✕ Clear
                </button>
                <button
                  onClick={close}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-slate-800 transition-colors text-lg leading-none ml-1"
                >
                  ›
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-blue-600 text-white rounded-br-sm'
                        : 'bg-slate-800 text-slate-200 rounded-bl-sm border border-slate-700'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}

              {/* Typing indicator */}
              <AnimatePresence>
                {isTyping && (
                  <motion.div
                    className="flex justify-start"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                  >
                    <div className="bg-slate-800 border border-slate-700 rounded-2xl rounded-bl-sm px-4 py-3 flex gap-1.5 items-center">
                      {[0, 0.15, 0.3].map((delay) => (
                        <motion.span
                          key={delay}
                          className="w-1.5 h-1.5 rounded-full bg-slate-400"
                          animate={{ y: [0, -4, 0] }}
                          transition={{ duration: 0.6, repeat: Infinity, delay, ease: 'easeInOut' }}
                        />
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div ref={bottomRef} />
            </div>

            {/* Quick prompts */}
            <div className="px-4 pb-2 shrink-0">
              <div className="text-[10px] text-slate-600 font-bold uppercase tracking-widest mb-2">
                Quick questions
              </div>
              <div className="flex flex-wrap gap-1.5">
                {quickPrompts.map((q) => (
                  <button
                    key={q}
                    onClick={() => sendMessage(q)}
                    disabled={isTyping}
                    className="text-[11px] px-2.5 py-1 rounded-full bg-slate-800 hover:bg-violet-600/20 border border-slate-700 hover:border-violet-500/40 text-slate-400 hover:text-violet-300 transition-colors disabled:opacity-40"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            {/* Input */}
            <div className="p-4 border-t border-slate-800 shrink-0">
              <div className="flex gap-2 items-end">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={onKey}
                  rows={2}
                  placeholder="Ask about physics…"
                  className="flex-1 resize-none bg-slate-800 border border-slate-700 focus:border-violet-500 outline-none rounded-xl px-3 py-2.5 text-sm text-white placeholder-slate-600 transition-colors"
                />
                <button
                  onClick={submit}
                  disabled={!input.trim() || isTyping}
                  className="w-9 h-9 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 grid place-items-center text-white transition-colors shrink-0"
                >
                  ↑
                </button>
              </div>
              <p className="text-[10px] text-slate-600 mt-1.5">Enter to send · Shift+Enter for newline</p>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
