import { useEffect, useRef, useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import type { ChartOptions } from 'chart.js';
import { usePendulumStore } from '../stores/pendulumStore';
import { useHistoryStore } from '../stores/historyStore';
import { useChallengeStore } from '../stores/challengeStore';
import { useTutorStore } from '../stores/tutorStore';
import { useAnimationLoop } from '../hooks/useAnimationLoop';
import { pendulumPeriod, computePendulumChart } from '../physics/pendulum';
import { SimulatorLayout } from '../components/ui/SimulatorLayout';
import { ParameterSlider } from '../components/ui/ParameterSlider';
import { ResultCard } from '../components/ui/ResultCard';
import { ExportMenu } from '../components/ui/ExportMenu';
import { ChallengeResult } from '../components/challenge/ChallengeResult';

const ACCENT = '#06b6d4';

function draw(
  canvas: HTMLCanvasElement,
  theta: number,
  L: number,
  initAngle: number,
  period: number,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = canvas.width, H = canvas.height;

  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 0, W, H);

  const pivX = W / 2, pivY = 72;

  // Scale to fill canvas regardless of L / initAngle
  const maxAngleRad = Math.max(Math.abs(initAngle * (Math.PI / 180)), 0.05);
  const maxVisualLen = Math.min(
    H - pivY - 55,
    (W / 2 - 50) / Math.sin(maxAngleRad),
  );
  const scale = maxVisualLen / L;
  const armLen = L * scale;

  const bobX = pivX + Math.sin(theta) * armLen;
  const bobY = pivY + Math.cos(theta) * armLen;

  // Ceiling
  ctx.fillStyle = 'rgba(148,163,184,0.18)';
  ctx.fillRect(pivX - 55, pivY - 8, 110, 8);

  // Vertical reference
  ctx.strokeStyle = 'rgba(255,255,255,0.07)';
  ctx.lineWidth = 1;
  ctx.setLineDash([5, 5]);
  ctx.beginPath(); ctx.moveTo(pivX, pivY); ctx.lineTo(pivX, pivY + armLen + 24); ctx.stroke();
  ctx.setLineDash([]);

  // Swing arc (shows range)
  if (maxAngleRad > 0.04) {
    ctx.beginPath();
    ctx.arc(pivX, pivY, armLen, Math.PI / 2 - maxAngleRad, Math.PI / 2);
    ctx.strokeStyle = 'rgba(6,182,212,0.15)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Rod
  ctx.beginPath(); ctx.moveTo(pivX, pivY); ctx.lineTo(bobX, bobY);
  ctx.strokeStyle = 'rgba(148,163,184,0.6)';
  ctx.lineWidth = 1.5; ctx.stroke();

  // Bob glow
  const grd = ctx.createRadialGradient(bobX, bobY, 0, bobX, bobY, 24);
  grd.addColorStop(0, 'rgba(6,182,212,0.45)');
  grd.addColorStop(1, 'transparent');
  ctx.fillStyle = grd;
  ctx.beginPath(); ctx.arc(bobX, bobY, 24, 0, Math.PI * 2); ctx.fill();

  // Bob
  const bobR = Math.min(14, Math.max(9, armLen * 0.07));
  ctx.fillStyle = ACCENT;
  ctx.beginPath(); ctx.arc(bobX, bobY, bobR, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath(); ctx.arc(bobX - bobR * 0.28, bobY - bobR * 0.3, bobR * 0.3, 0, Math.PI * 2); ctx.fill();

  // Pivot pin
  ctx.fillStyle = '#64748b';
  ctx.beginPath(); ctx.arc(pivX, pivY, 5, 0, Math.PI * 2); ctx.fill();

  // HUD
  ctx.fillStyle = 'rgba(100,116,139,0.6)';
  ctx.font = '11px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`T = ${period.toFixed(3)} s`, 16, H - 28);
  ctx.fillText(`θ = ${(theta * 180 / Math.PI).toFixed(1)}°`, 16, H - 12);
}

export function PendulumPage() {
  const historyStore = useHistoryStore();
  const p = usePendulumStore();
  const challenge = useChallengeStore();
  const tutor = useTutorStore();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Set tutor context on mount
  useEffect(() => { tutor.setContext('pendulum'); }, []);

  // Apply challenge params when entering running phase
  useEffect(() => {
    if (challenge.phase === 'running' && challenge.activeChallenge?.lab === 'pendulum') {
      const cp = challenge.activeChallenge.params;
      if (cp['length']    !== undefined) p.setLength(cp['length']);
      if (cp['initAngle'] !== undefined) p.setInitAngle(cp['initAngle']);
      if (cp['gravity']   !== undefined) p.setGravity(cp['gravity']);
      if (cp['damping']   !== undefined) p.setDamping(cp['damping']);
      p.reset();
      p.setRunning(true);
    }
  }, [challenge.phase]);

  const period = useMemo(() => pendulumPeriod(p.length, p.gravity), [p.length, p.gravity]);

  const chartPts = useMemo(
    () => computePendulumChart(p.length, p.gravity, p.initAngle, p.damping),
    [p.length, p.gravity, p.initAngle, p.damping],
  );

  // Tick physics
  useAnimationLoop((dt) => p.step(dt), p.isRunning);

  // Redraw
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = canvas.offsetWidth;
    if (w > 0 && canvas.width !== w) canvas.width = w;
    if (canvas.height !== 360) canvas.height = 360;
    draw(canvas, p.physState.theta, p.length, p.initAngle, period);
  });

  const handleSave = () =>
    historyStore.add({
      lab: 'pendulum',
      label: `L=${p.length}m · θ₀=${p.initAngle}° · g=${p.gravity} m/s²`,
      params: { length: p.length, initAngle: p.initAngle, gravity: p.gravity, damping: p.damping },
      results: {
        period:    period.toFixed(3) + ' s',
        frequency: (1 / period).toFixed(3) + ' Hz',
      },
    });

  const handleStopAndScore = () => {
    p.setRunning(false);
    challenge.complete(period);
  };

  const chartData = {
    datasets: [{
      label: 'θ(t)',
      data: chartPts,
      borderColor: ACCENT,
      backgroundColor: 'rgba(6,182,212,0.06)',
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
    plugins: { legend: { display: false } },
    scales: {
      x: { type: 'linear', title: { display: true, text: 'Time (s)', color: '#475569' }, grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#475569' } },
      y: { title: { display: true, text: 'Angle (°)', color: '#475569' }, grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#475569' } },
    },
  };

  const exportData = {
    labName: 'Pendulum',
    params: { 'Length': `${p.length} m`, 'Initial Angle': `${p.initAngle}°`, 'Gravity': `${p.gravity} m/s²`, 'Damping': `${p.damping}` },
    results: { 'Period': `${period.toFixed(3)} s`, 'Frequency': `${(1 / period).toFixed(3)} Hz` },
  };

  const inChallenge = challenge.phase === 'running' && challenge.activeChallenge?.lab === 'pendulum';

  return (
    <SimulatorLayout
      title="Pendulum"
      subtitle="Exact nonlinear RK4 integration · Damping control · θ(t) chart"
      icon="◌"
      accentHex={ACCENT}
      canvasSlot={<canvas ref={canvasRef} className="w-full block" style={{ height: 360 }} />}
      controlsSlot={
        <div className="space-y-5">
          <ParameterSlider label="Length"        unit="m"    value={p.length}    min={0.2} max={5}  step={0.1} accentHex={ACCENT} onChange={p.setLength} />
          <ParameterSlider label="Initial Angle" unit="°"    value={p.initAngle} min={5}   max={80} step={1}   accentHex={ACCENT} onChange={p.setInitAngle} />
          <ParameterSlider label="Gravity"       unit="m/s²" value={p.gravity}   min={1}   max={20} step={0.1} accentHex={ACCENT} onChange={p.setGravity} />
          <ParameterSlider label="Damping (b)"   unit=""     value={p.damping}   min={0}   max={2}  step={0.01} accentHex={ACCENT} onChange={p.setDamping} />

          <div className="flex gap-2 pt-1">
            <button
              onClick={() => p.isRunning ? p.setRunning(false) : (p.reset(), p.setRunning(true))}
              className="flex-1 py-2.5 rounded-lg text-sm font-semibold transition-colors"
              style={{ background: p.isRunning ? '#334155' : ACCENT, color: '#fff' }}
            >
              {p.isRunning ? '⏸ Pause' : '▶ Start'}
            </button>
            <button
              onClick={p.reset}
              className="flex-1 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold transition-colors"
            >
              ↺ Reset
            </button>
          </div>

          {inChallenge && (
            <button
              onClick={handleStopAndScore}
              className="w-full py-2.5 rounded-lg text-sm font-semibold transition-colors"
              style={{ background: '#f59e0b', color: '#000' }}
            >
              ⚡ Stop & Score Challenge
            </button>
          )}

          <div className="flex gap-2">
            <button
              onClick={handleSave}
              className="flex-1 py-2 rounded-lg border border-slate-700 hover:border-slate-500 text-slate-400 hover:text-white text-xs font-medium transition-colors"
            >
              + Save to History
            </button>
            <ExportMenu data={exportData} />
          </div>

          {challenge.phase === 'result' && challenge.activeChallenge?.lab === 'pendulum' && (
            <ChallengeResult />
          )}

          <div className="space-y-1.5 pt-1">
            <div className="text-[10px] font-bold text-slate-600 uppercase tracking-widest mb-2">Formulas</div>
            {['T = 2π√(L / g)', 'α = −(g/L)·sin(θ)', 'f = 1 / T'].map((f) => (
              <div key={f} className="font-mono text-[11px] text-slate-300 bg-slate-800/60 border-l-2 px-3 py-1.5 rounded-r" style={{ borderLeftColor: ACCENT }}>
                {f}
              </div>
            ))}
          </div>
        </div>
      }
      resultsSlot={
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <ResultCard label="Period T"    value={period.toFixed(3)}                                unit="s"   accentHex={ACCENT} />
          <ResultCard label="Frequency"   value={(1 / period).toFixed(3)}                          unit="Hz"  accentHex={ACCENT} />
          <ResultCard label="Current θ"   value={(p.physState.theta * 180 / Math.PI).toFixed(1)}  unit="°"   accentHex={ACCENT} />
          <ResultCard label="Angular ω"   value={p.physState.omega.toFixed(3)}                     unit="r/s" accentHex={ACCENT} />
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
