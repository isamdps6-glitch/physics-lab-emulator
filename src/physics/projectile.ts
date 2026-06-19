import type { Point2D, ProjectileParams, ProjectileResults } from '../types';

export function computeResults(p: ProjectileParams): ProjectileResults {
  const rad = p.angle * (Math.PI / 180);
  const vx  = p.v0 * Math.cos(rad);
  const vy  = p.v0 * Math.sin(rad);
  const T   = (2 * vy) / p.gravity;
  return {
    range:     vx * T,
    maxHeight: (vy * vy) / (2 * p.gravity),
    totalTime: T,
    vx,
    vy,
  };
}

export function computeTrajectory(p: ProjectileParams, steps = 280): Point2D[] {
  const { vx, vy, totalTime } = computeResults(p);
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = (i / steps) * totalTime;
    return { x: vx * t, y: vy * t - 0.5 * p.gravity * t * t };
  });
}
