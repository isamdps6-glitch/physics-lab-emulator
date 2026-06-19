import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { Dashboard } from './pages/Dashboard';
import { ProjectilePage } from './pages/ProjectilePage';
import { PendulumPage } from './pages/PendulumPage';
import { SpringPage } from './pages/SpringPage';
import { FormulasPage } from './pages/FormulasPage';
import { HistoryPage } from './pages/HistoryPage';
import { ChallengePage } from './pages/ChallengePage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/"            element={<Dashboard />} />
          <Route path="/projectile"  element={<ProjectilePage />} />
          <Route path="/pendulum"    element={<PendulumPage />} />
          <Route path="/spring"      element={<SpringPage />} />
          <Route path="/formulas"    element={<FormulasPage />} />
          <Route path="/history"     element={<HistoryPage />} />
          <Route path="/challenges"  element={<ChallengePage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
