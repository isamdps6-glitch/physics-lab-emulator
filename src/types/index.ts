export interface Point2D { x: number; y: number }

export interface ProjectileParams {
  v0: number;      // m/s
  angle: number;   // degrees
  gravity: number; // m/s²
}

export interface ProjectileResults {
  range: number;
  maxHeight: number;
  totalTime: number;
  vx: number;
  vy: number;
}

export interface PendulumState {
  theta: number; // radians
  omega: number; // rad/s
}

export interface SpringParams {
  mass: number; // kg
  k: number;    // N/m
  x0: number;   // m — initial displacement
  b: number;    // N·s/m — damping
}

export interface SpringResults {
  omega0: number;
  omegaD: number;
  period: number;
  dampingRatio: number;
}

export interface ExperimentRecord {
  id: string;
  lab: 'projectile' | 'pendulum' | 'spring';
  label: string;
  params: Record<string, number>;
  results: Record<string, string>;
  timestamp: number;
}
