import { useEffect, useRef, useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import type { ChartOptions } from 'chart.js';
import { useProjectileStore } from '../stores/projectileStore';
import { useHistoryStore } from '../stores/historyStore';
import { useChallengeStore } from '../stores/challengeStore';
import { useTutorStore } from '../stores/tutorStore';
import { useAnimationLoop } from '../hooks/useAnimationLoop';
import { computeResults, computeTrajectory } from '../physics/projectile';
import { SimulatorLayout } from '../components/ui/SimulatorLayout';
import { ParameterSlider } from '../components/ui/ParameterSlider';
import { ResultCard } from '../components/ui/ResultCard';
import { ExportMenu } from '../components/ui/ExportMenu';
import { ChallengeResult } from '../components/challenge/ChallengeResult';
import type { Point2D } from '../types';

const ACCENT = '#3b82f6';

// ── Pure canvas draw (called outside React render cycle) ────
function draw(
  canvas: HTMLCanvasElement,
  traj: Point2D[],
  results: ReturnType<typeof computeResults>,
  elapsed: number,
  angle: number,
  active: boolean,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const W = canvas.width, H = canvas.height;
  const pL = 52, pR = 20, pT = 20, pB = 44;
  const dW = W - pL - pR, dH = H - pT - pB;
  const sX = dW / (results.range || 1);
  const sY = dH / (results.maxHeight || 1);
  const px = (x: number) => pL + x * sX;
  const py = (y: number) => H - pB - y * sY;

  // Background
  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 0, W, H);

  // Grid
  ctx.strokeStyle = 'rgba(255,255,255,0.035)';
  ctx.lineWidth = 1;
  for (let x = pL; x <= W - pR; x += 60) {
    ctx.beginPath(); ctx.moveTo(x, pT); ctx.lineTo(x, H - pB); ctx.stroke();
  }
  for (let y = pT; y <= H - pB; y += 44) {
    ctx.beginPath(); ctx.moveTo(pL, y); ctx.lineTo(W - pR, y); ctx.stroke();
  }

  // Axes
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(pL, H - pB); ctx.lineTo(W - pR, H - pB); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(pL, pT); ctx.lineTo(pL, H - pB); ctx.stroke();

  // Axis labels
  ctx.fillStyle = 'rgba(100,116,139,0.7)';
  ctx.font = '11px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText('Distance (m)', W / 2, H - 8);
  ctx.save();
  ctx.translate(13, H / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText('Height (m)', 0, 0);
  ctx.restore();

  // Ghost trajectory
  if (traj.length > 1) {
    ctx.beginPath();
    traj.forEach((p, i) =>
      i === 0 ? ctx.moveTo(px(p.x), py(p.y)) : ctx.lineTo(px(p.x), py(p.y)),
    );
    ctx.strokeStyle = 'rgba(59,130,246,0.18)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  if (active || elapsed > 0) {
    // Animated trail
    const frac    = elapsed / results.totalTime;
    const stopIdx = Math.min(Math.floor(frac * (traj.length - 1)), traj.length - 1);

    if (stopIdx > 0) {
      ctx.beginPath();
      traj.slice(0, stopIdx + 1).forEach((p, i) =>
        i === 0 ? ctx.moveTo(px(p.x), py(p.y)) : ctx.lineTo(px(p.x), py(p.y)),
      );
      ctx.strokeStyle = ACCENT;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    // Ball
    const pt = traj[stopIdx] ?? traj[traj.length - 1];
    const bx = px(pt.x), by = py(Math.max(0, pt.y));
    const g  = ctx.createRadialGradient(bx, by, 0, bx, by, 20);
    g.addColorStop(0, 'rgba(59,130,246,0.5)');
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(bx, by, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(bx, by, 6, 0, Math.PI * 2); ctx.fill();
  } else {
    // Static: cannon + angle guide
    const ox = px(0), oy = py(0);
    const a  = angle * (Math.PI / 180);
    ctx.fillStyle = '#475569';
    ctx.beginPath(); ctx.arc(ox, oy, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + 58 * Math.cos(a), oy - 58 * Math.sin(a)); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#f59e0b';
    ctx.font = '11px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`${angle}°`, ox + 63 * Math.cos(a), oy - 60 * Math.sin(a) + 4);
  }
}

// ── Component ────────────────────────────────────────────────
export function ProjectilePage() {
  const store = useProjectileStore();
  const { add } = useHistoryStore();
  const challenge = useChallengeStore();
  const tutor = useTutorStore();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wasRunningRef = useRef(false);

  // Set tutor context on mount
  useEffect(() => { tutor.setContext('projectile'); }, []);

  // Apply challenge params when entering running phase
  useEffect(() => {
    if (challenge.phase === 'running' && challenge.activeChallenge?.lab === 'projectile') {
      const p = challenge.activeChallenge.params;
      if (p.v0      !== undefined) store.setV0(p.v0);
      if (p.angle   !== undefined) store.setAngle(p.angle);
      if (p.gravity !== undefined) store.setGravity(p.gravity);
      store.reset();
      store.setRunning(true);
    }
  }, [challenge.phase]);

  const results = useMemo(
    () => computeResults({ v0: store.v0, angle: store.angle, gravity: store.gravity }),
    [store.v0, store.angle, store.gravity],
  );
  const traj = useMemo(
    () => computeTrajectory({ v0: store.v0, angle: store.angle, gravity: store.gravity }),
    [store.v0, store.angle, store.gravity],
  );

  // Animation tick — detect completion for challenge scoring
  useAnimationLoop((dt) => {
    store.advance(dt * 1.5, results.totalTime);
  }, store.isRunning);

  useEffect(() => {
    if (wasRunningRef.current && !store.isRunning && store.elapsed > 0) {
      if (challenge.phase === 'running' && challenge.activeChallenge?.lab === 'projectile') {
        const key = challenge.activeChallenge.targetKey as keyof typeof results;
        challenge.complete(results[key] as number);
      }
    }
    wasRunningRef.current = store.isRunning;
  }, [store.isRunning]);

  // Redraw canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = canvas.offsetWidth;
    if (w > 0 && canvas.width !== w) canvas.width = w;
    if (canvas.height !== 320) canvas.height = 320;
    draw(canvas, traj, results, store.elapsed, store.angle, store.isRunning);
  });

  const handleSave = () =>
    add({
      lab: 'projectile',
      label: `v₀=${store.v0} m/s · θ=${store.angle}° · g=${store.gravity} m/s²`,
      params: { v0: store.v0, angle: store.angle, gravity: store.gravity },
      results: {
        range:     results.range.toFixed(2) + ' m',
        maxHeight: results.maxHeight.toFixed(2) + ' m',
        totalTime: results.totalTime.toFixed(3) + ' s',
      },
    });

  const chartData = {
    datasets: [{
      label: 'Trajectory',
      data: traj.filter((_, i) => i % 3 === 0).map((p) => ({
        x: +p.x.toFixed(1), y: +p.y.toFixed(1),
      })),
      borderColor: ACCENT,
      backgroundColor: 'rgba(59,130,246,0.07)',
      borderWidth: 2,
      pointRadius: 0,
      fill: true,
      tension: 0.3,
    }],
  };

  const chartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    plugins: { legend: { display: false }, tooltip: { backgroundColor: '#0f172a', borderColor: '#334155', borderWidth: 1 } },
    scales: {
      x: { type: 'linear', min: 0, title: { display: true, text: 'Distance (m)', color: '#475569' }, grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#475569' } },
      y: { type: 'linear', min: 0, title: { display: true, text: 'Height (m)', color: '#475569' }, grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#475569' } },
    },
  };

  const exportData = {
    labName: 'Projectile Motion',
    params: { 'Initial Velocity': `${store.v0} m/s`, 'Launch Angle': `${store.angle}°`, 'Gravity': `${store.gravity} m/s²` },
    results: { 'Range': `${results.range.toFixed(2)} m`, 'Max Height': `${results.maxHeight.toFixed(2)} m`, 'Flight Time': `${results.totalTime.toFixed(3)} s`, 'Horizontal Speed': `${results.vx.toFixed(2)} m/s` },
  };

  return (
    <SimulatorLayout
      title="Projectile Motion"
      subtitle="Kinematic equations · Animated trajectory · Real-time chart"
      icon="↗"
      accentHex={ACCENT}
      canvasSlot={<canvas ref={canvasRef} className="w-full block" style={{ height: 320 }} />}
      controlsSlot={
        <div className="space-y-5">
          <ParameterSlider label="Initial Velocity" unit="m/s"  value={store.v0}      min={5}  max={100} step={1}   accentHex={ACCENT} onChange={(v) => store.setV0(v)} />
          <ParameterSlider label="Launch Angle"     unit="°"    value={store.angle}   min={1}  max={89}  step={1}   accentHex={ACCENT} onChange={(v) => store.setAngle(v)} />
          <ParameterSlider label="Gravity"          unit="m/s²" value={store.gravity} min={1}  max={20}  step={0.1} accentHex={ACCENT} onChange={(v) => store.setGravity(v)} />

          <div className="flex gap-2 pt-1">
            <button
              onClick={() => { store.reset(); store.setRunning(true); }}
              disabled={store.isRunning}
              className="flex-1 py-2.5 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50"
              style={{ background: ACCENT, color: '#fff' }}
            >
              {store.isRunning ? 'Running…' : '▶ Launch'}
            </button>
            <button
              onClick={store.reset}
              className="flex-1 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold transition-colors"
            >
              ↺ Reset
            </button>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleSave}
              className="flex-1 py-2 rounded-lg border border-slate-700 hover:border-slate-500 text-slate-400 hover:text-white text-xs font-medium transition-colors"
            >
              + Save to History
            </button>
            <ExportMenu data={exportData} />
          </div>

          {challenge.phase === 'result' && challenge.activeChallenge?.lab === 'projectile' && (
            <ChallengeResult />
          )}

          <div className="space-y-1.5 pt-1">
            <div className="text-[10px] font-bold text-slate-600 uppercase tracking-widest mb-2">Formulas</div>
            {['R = v₀²·sin(2θ) / g', 'H = v₀²·sin²(θ) / 2g', 'T = 2·v₀·sin(θ) / g'].map((f) => (
              <div key={f} className="font-mono text-[11px] text-slate-300 bg-slate-800/60 border-l-2 px-3 py-1.5 rounded-r" style={{ borderLeftColor: ACCENT }}>
                {f}
              </div>
            ))}
          </div>
        </div>
      }
      resultsSlot={
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <ResultCard label="Range"        value={results.range.toFixed(1)}       unit="m"   accentHex={ACCENT} />
          <ResultCard label="Max Height"   value={results.maxHeight.toFixed(1)}   unit="m"   accentHex={ACCENT} />
          <ResultCard label="Flight Time"  value={results.totalTime.toFixed(2)}   unit="s"   accentHex={ACCENT} />
          <ResultCard label="Horiz. Speed" value={results.vx.toFixed(1)}          unit="m/s" accentHex={ACCENT} />
        </div>
      }
      chartSlot={
        <div style={{ height: 200 }}>
          <Line data={chartData} options={chartOptions} />
        </div>
      }
    />
  );
}
