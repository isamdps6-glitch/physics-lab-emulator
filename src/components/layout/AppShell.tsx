import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TutorPanel } from '../tutor/TutorPanel';
import { useTutorStore } from '../../stores/tutorStore';

export function AppShell() {
  const { toggle } = useTutorStore();

  return (
    <div className="flex h-screen bg-slate-950 overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-6 lg:p-8">
        <div className="max-w-6xl">
          <Outlet />
        </div>
      </main>

      {/* AI Tutor FAB */}
      <button
        onClick={toggle}
        title="Open AI Physics Tutor"
        className="fixed bottom-6 right-6 z-40 w-12 h-12 rounded-2xl bg-violet-600 hover:bg-violet-500 shadow-xl shadow-violet-600/40 grid place-items-center text-white text-xl transition-all hover:scale-110 active:scale-95"
      >
        ✦
      </button>

      <TutorPanel />
    </div>
  );
}
