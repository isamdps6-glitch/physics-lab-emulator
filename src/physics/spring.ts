import type { SpringParams, SpringResults, Point2D } from '../types';

export function computeSpringResults(p: SpringParams): SpringResults {
  const omega0 = Math.sqrt(p.k / p.mass);
  const zeta   = p.b / (2 * Math.sqrt(p.k * p.mass));
  const omegaD = omega0 * Math.sqrt(Math.max(0, 1 - zeta * zeta));
  const period = omegaD > 1e-6 ? (2 * Math.PI) / omegaD : Infinity;
  return { omega0, omegaD, period, dampingRatio: zeta };
}

export function springPosition(p: SpringParams, t: number): number {
  const { omega0, omegaD, dampingRatio: z } = computeSpringResults(p);
  if (z < 1 - 1e-6) {
    return p.x0 * Math.exp(-z * omega0 * t) * Math.cos(omegaD * t);
  } else if (z < 1 + 1e-6) {
    // Critically damped
    return p.x0 * Math.exp(-omega0 * t) * (1 + omega0 * t);
  } else {
    // Overdamped
    const r1 = -omega0 * (z + Math.sqrt(z * z - 1));
    const r2 = -omega0 * (z - Math.sqrt(z * z - 1));
    const A  = (p.x0 * r2) / (r2 - r1);
    const B  = -(p.x0 * r1) / (r2 - r1);
    return A * Math.exp(r1 * t) + B * Math.exp(r2 * t);
  }
}

/** Pre-compute 5 periods of x(t) for the chart. */
export function computeSpringChart(p: SpringParams, steps = 300): Point2D[] {
  const { period, dampingRatio } = computeSpringResults(p);
  const tMax = isFinite(period) ? period * Math.max(5, dampingRatio > 0.5 ? 3 : 6) : 10;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = (i / steps) * tMax;
    return { x: +t.toFixed(3), y: +springPosition(p, t).toFixed(4) };
  });
}
