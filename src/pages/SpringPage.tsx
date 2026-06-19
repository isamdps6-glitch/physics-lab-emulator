import { useEffect, useRef, useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import type { ChartOptions } from 'chart.js';
import { useSpringStore } from '../stores/springStore';
import { useHistoryStore } from '../stores/historyStore';
import { useChallengeStore } from '../stores/challengeStore';
import { useTutorStore } from '../stores/tutorStore';
import { useAnimationLoop } from '../hooks/useAnimationLoop';
import { computeSpringResults, springPosition, computeSpringChart } from '../physics/spring';
import { SimulatorLayout } from '../components/ui/SimulatorLayout';
import { ParameterSlider } from '../components/ui/ParameterSlider';
import { ResultCard } from '../components/ui/ResultCard';
import { ExportMenu } from '../components/ui/ExportMenu';
import { ChallengeResult } from '../components/challenge/ChallengeResult';

const ACCENT = '#a78bfa';

// ── Draw spring (sinusoidal zigzag) ─────────────────────────
function drawSpringCoil(
  ctx: CanvasRenderingContext2D,
  cx: number,
  y1: number,
  y2: number,
  amplitude: number,
  coils: number,
) {
  const steps = coils * 20;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const t      = i / steps;
    const spx    = cx + amplitude * Math.sin(t * coils * Math.PI * 2);
    const spy    = y1 + t * (y2 - y1);
    i === 0 ? ctx.moveTo(spx, spy) : ctx.lineTo(spx, spy);
  }
  ctx.stroke();
}

function draw(canvas: HTMLCanvasElement, mass: number, k: number, x0: number, b: number, elapsed: number) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = canvas.width, H = canvas.height;

  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 0, W, H);

  const cx  = W / 2;
  const wallY = 50;
  const maxDisp = Math.abs(x0);
  // Equilibrium mass center in canvas coords
  const equilY = H / 2 + 20;
  // Scale: visually show ±x0 displacement with enough room
  const dispScale = Math.min(120 / (maxDisp || 0.01), (H - wallY - 120) / (2 * (maxDisp || 0.01)));

  const xNow    = springPosition({ mass, k, x0, b }, elapsed);
  const massCY  = equilY + xNow * dispScale;
  const massH   = 40;

  // Ceiling
  ctx.fillStyle = 'rgba(148,163,184,0.18)';
  ctx.fillRect(cx - 60, wallY - 8, 120, 8);

  // Equilibrium line (dashed)
  ctx.strokeStyle = 'rgba(255,255,255,0.07)';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.moveTo(cx - 90, equilY); ctx.lineTo(cx + 90, equilY); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(100,116,139,0.4)';
  ctx.font = '10px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('equil.', cx + 95, equilY + 4);

  // Spring
  ctx.strokeStyle = ACCENT;
  ctx.lineWidth = 1.8;
  drawSpringCoil(ctx, cx, wallY, massCY - massH / 2, 22, 8);

  // Mass glow
  const grd = ctx.createRadialGradient(cx, massCY, 0, cx, massCY, 40);
  grd.addColorStop(0, 'rgba(167,139,250,0.35)');
  grd.addColorStop(1, 'transparent');
  ctx.fillStyle = grd;
  ctx.fillRect(cx - 40, massCY - massH / 2, 80, massH + 20);

  // Mass block
  const mW = 60;
  ctx.fillStyle = '#312e81';
  ctx.strokeStyle = ACCENT;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(cx - mW / 2, massCY - massH / 2, mW, massH, 6);
  ctx.fill();
  ctx.stroke();

  // Mass label
  ctx.fillStyle = ACCENT;
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`${mass} kg`, cx, massCY + 4.5);

  // HUD
  ctx.fillStyle = 'rgba(100,116,139,0.6)';
  ctx.font = '11px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`x = ${xNow.toFixed(3)} m`, 16, H - 28);
  ctx.fillText(`t = ${elapsed.toFixed(2)} s`, 16, H - 12);
}

// ── Component ────────────────────────────────────────────────
export function SpringPage() {
  const s = useSpringStore();
  const { add } = useHistoryStore();
  const challenge = useChallengeStore();
  const tutor = useTutorStore();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Set tutor context on mount
  useEffect(() => { tutor.setContext('spring'); }, []);

  // Apply challenge params when entering running phase
  useEffect(() => {
    if (challenge.phase === 'running' && challenge.activeChallenge?.lab === 'spring') {
      const cp = challenge.activeChallenge.params;
      if (cp['mass'] !== undefined) s.setMass(cp['mass']);
      if (cp['k']    !== undefined) s.setK(cp['k']);
      if (cp['x0']   !== undefined) s.setX0(cp['x0']);
      if (cp['b']    !== undefined) s.setB(cp['b']);
      s.reset();
      s.setRunning(true);
    }
  }, [challenge.phase]);

  const results = useMemo(
    () => computeSpringResults({ mass: s.mass, k: s.k, x0: s.x0, b: s.b }),
    [s.mass, s.k, s.x0, s.b],
  );

  const chartPts = useMemo(
    () => computeSpringChart({ mass: s.mass, k: s.k, x0: s.x0, b: s.b }),
    [s.mass, s.k, s.x0, s.b],
  );

  useAnimationLoop((dt) => s.advance(dt), s.isRunning);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = canvas.offsetWidth;
    if (w > 0 && canvas.width !== w) canvas.width = w;
    if (canvas.height !== 400) canvas.height = 400;
    draw(canvas, s.mass, s.k, s.x0, s.b, s.elapsed);
  });

  const xNow    = springPosition({ mass: s.mass, k: s.k, x0: s.x0, b: s.b }, s.elapsed);
  const regime  = results.dampingRatio < 1 - 1e-4
    ? 'Underdamped'
    : results.dampingRatio > 1 + 1e-4
    ? 'Overdamped'
    : 'Critically Damped';

  const handleSave = () =>
    add({
      lab: 'spring',
      label: `k=${s.k} N/m · m=${s.mass} kg · x₀=${s.x0} m · b=${s.b}`,
      params: { mass: s.mass, k: s.k, x0: s.x0, b: s.b },
      results: {
        period:  isFinite(results.period) ? results.period.toFixed(3) + ' s' : '∞',
        omega0:  results.omega0.toFixed(3) + ' r/s',
        zeta:    results.dampingRatio.toFixed(3),
        regime,
      },
    });

  const handleStopAndScore = () => {
    s.setRunning(false);
    const key = challenge.activeChallenge?.targetKey;
    const actual =
      key === 'period'       ? results.period :
      key === 'omega0'       ? results.omega0 :
      key === 'dampingRatio' ? results.dampingRatio : 0;
    challenge.complete(actual);
  };

  const chartData = {
    datasets: [{
      label: 'x(t)',
      data: chartPts,
      borderColor: ACCENT,
      backgroundColor: 'rgba(167,139,250,0.06)',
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
      y: { title: { display: true, text: 'Displacement (m)', color: '#475569' }, grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#475569' } },
    },
  };

  const exportData = {
    labName: 'Spring Oscillation',
    params: { 'Mass': `${s.mass} kg`, 'Spring Constant': `${s.k} N/m`, 'Initial Displacement': `${s.x0} m`, 'Damping': `${s.b} N·s/m` },
    results: {
      'Period':        isFinite(results.period) ? `${results.period.toFixed(3)} s` : '∞',
      'Nat. Freq. ω₀': `${results.omega0.toFixed(3)} r/s`,
      'Damping Ratio': results.dampingRatio.toFixed(3),
      'Regime':        regime,
    },
  };

  const inChallenge = challenge.phase === 'running' && challenge.activeChallenge?.lab === 'spring';

  return (
    <SimulatorLayout
      title="Spring Oscillation"
      subtitle="Damped harmonic oscillator · Underdamped / critical / overdamped regimes"
      icon="⌀"
      accentHex={ACCENT}
      canvasSlot={<canvas ref={canvasRef} className="w-full block" style={{ height: 400 }} />}
      controlsSlot={
        <div className="space-y-5">
          <ParameterSlider label="Mass"             unit="kg"    value={s.mass} min={0.1} max={10}  step={0.1}  accentHex={ACCENT} onChange={s.setMass} />
          <ParameterSlider label="Spring Constant k" unit="N/m"  value={s.k}    min={1}   max={100} step={1}    accentHex={ACCENT} onChange={s.setK} />
          <ParameterSlider label="Initial Disp. x₀" unit="m"    value={s.x0}   min={0.05}max={2}   step={0.05} accentHex={ACCENT} onChange={s.setX0} />
          <ParameterSlider label="Damping b"         unit="N·s/m" value={s.b}   min={0}   max={20}  step={0.1}  accentHex={ACCENT} onChange={s.setB} />

          <div className="flex gap-2 pt-1">
            <button
              onClick={() => s.isRunning ? s.setRunning(false) : (s.reset(), s.setRunning(true))}
              className="flex-1 py-2.5 rounded-lg text-sm font-semibold transition-colors"
              style={{ background: s.isRunning ? '#334155' : ACCENT, color: '#fff' }}
            >
              {s.isRunning ? '⏸ Pause' : '▶ Start'}
            </button>
            <button
              onClick={s.reset}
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

          {challenge.phase === 'result' && challenge.activeChallenge?.lab === 'spring' && (
            <ChallengeResult />
          )}

          <div className="space-y-1.5 pt-1">
            <div className="text-[10px] font-bold text-slate-600 uppercase tracking-widest mb-2">Formulas</div>
            {["F = −kx", "ω₀ = √(k/m)", "ζ = b/(2√km)", "x(t) = x₀e^(−ζω₀t)cos(ω_d·t)"].map((f) => (
              <div key={f} className="font-mono text-[11px] text-slate-300 bg-slate-800/60 border-l-2 px-3 py-1.5 rounded-r" style={{ borderLeftColor: ACCENT }}>
                {f}
              </div>
            ))}
          </div>
        </div>
      }
      resultsSlot={
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <ResultCard label="Period"         value={isFinite(results.period) ? results.period.toFixed(3) : '∞'} unit="s"   accentHex={ACCENT} />
          <ResultCard label="Nat. Freq. ω₀"  value={results.omega0.toFixed(3)} unit="r/s" accentHex={ACCENT} />
          <ResultCard label="Damping Ratio ζ" value={results.dampingRatio.toFixed(3)} accentHex={ACCENT} />
          <ResultCard label="Displacement"   value={xNow.toFixed(3)}            unit="m"   accentHex={ACCENT} />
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
