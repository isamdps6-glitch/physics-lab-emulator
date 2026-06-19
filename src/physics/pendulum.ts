import type { PendulumState, Point2D } from '../types';

export function pendulumPeriod(L: number, g: number): number {
  return 2 * Math.PI * Math.sqrt(L / g);
}

export function rk4Step(
  s: PendulumState,
  L: number,
  g: number,
  b: number,
  dt: number,
): PendulumState {
  const accel = (th: number, om: number) => -(g / L) * Math.sin(th) - b * om;

  const k1th = s.omega;             const k1om = accel(s.theta, s.omega);
  const k2th = s.omega + k1om*dt/2; const k2om = accel(s.theta + k1th*dt/2, k2th);
  const k3th = s.omega + k2om*dt/2; const k3om = accel(s.theta + k2th*dt/2, k3th);
  const k4th = s.omega + k3om*dt;   const k4om = accel(s.theta + k3th*dt, k4th);

  return {
    theta: s.theta + (dt / 6) * (k1th + 2*k2th + 2*k3th + k4th),
    omega: s.omega + (dt / 6) * (k1om + 2*k2om + 2*k3om + k4om),
  };
}

/** Pre-compute 3 periods of θ(t) for the chart. */
export function computePendulumChart(
  L: number, g: number, initAngleDeg: number, b: number, steps = 300,
): Point2D[] {
  const T    = pendulumPeriod(L, g);
  const tMax = T * 3;
  const dt   = tMax / steps;
  let state: PendulumState = { theta: initAngleDeg * (Math.PI / 180), omega: 0 };

  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i * dt;
    if (i > 0) state = rk4Step(state, L, g, b, dt);
    return { x: +t.toFixed(3), y: +(state.theta * 180 / Math.PI).toFixed(2) };
  });
}
