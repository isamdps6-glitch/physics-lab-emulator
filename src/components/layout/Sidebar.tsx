import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';

const NAV = [
  { to: '/',           label: 'Dashboard',          icon: '◈', end: true },
  { to: '/projectile', label: 'Projectile Motion',  icon: '↗' },
  { to: '/pendulum',   label: 'Pendulum',            icon: '◌' },
  { to: '/spring',     label: 'Spring Oscillation',  icon: '⌀' },
  { to: '/challenges', label: 'Challenges',           icon: '⚡' },
  { to: '/formulas',   label: 'Formulas',             icon: '∑' },
  { to: '/history',    label: 'History',              icon: '⊙' },
];

const LABS  = NAV.slice(0, 5);
const TOOLS = NAV.slice(5);

export function Sidebar() {
  return (
    <aside className="w-56 shrink-0 h-screen bg-slate-900 border-r border-slate-800 flex flex-col sticky top-0 select-none">
      {/* Logo */}
      <div className="h-[60px] px-4 flex items-center gap-3 border-b border-slate-800">
        <div className="w-8 h-8 rounded-lg bg-blue-600 grid place-items-center text-base font-bold shadow-lg shadow-blue-600/30 shrink-0">
          ⚛
        </div>
        <div>
          <div className="text-sm font-bold text-white leading-tight">Physics Lab AI</div>
          <div className="text-[10px] text-slate-500 font-medium">Version 2.0</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-3 space-y-0.5 overflow-y-auto">
        <SectionLabel>Labs</SectionLabel>
        {LABS.map((item) => <NavItem key={item.to} {...item} />)}

        <div className="pt-3">
          <SectionLabel>Reference</SectionLabel>
          {TOOLS.map((item) => <NavItem key={item.to} {...item} />)}
        </div>
      </nav>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-slate-800 text-[10px] text-slate-600 font-medium">
        Portfolio · Physics Lab AI v3
      </div>
    </aside>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="px-2 py-1 mb-1 text-[10px] font-bold text-slate-600 uppercase tracking-widest">
      {children}
    </div>
  );
}

function NavItem({ to, label, icon, end }: (typeof NAV)[0]) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `group flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors duration-150 ${
          isActive
            ? 'bg-blue-500/15 text-blue-300 border border-blue-500/25'
            : 'text-slate-400 hover:text-white hover:bg-slate-800'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <motion.span
            className="text-sm leading-none"
            animate={{ scale: isActive ? 1.15 : 1 }}
            transition={{ duration: 0.15 }}
          >
            {icon}
          </motion.span>
          {label}
        </>
      )}
    </NavLink>
  );
}
