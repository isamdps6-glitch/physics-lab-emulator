export interface Challenge {
  id: string;
  lab: 'projectile' | 'pendulum' | 'spring';
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  description: string;
  hint: string;
  params: Record<string, number>;
  targetKey: string;
  targetLabel: string;
  targetUnit: string;
}

export const challenges: Challenge[] = [
  // ── Projectile ───────────────────────────────────────
  {
    id: 'proj-1',
    lab: 'projectile',
    title: 'The 45° Rule',
    difficulty: 'Easy',
    description: 'A ball is launched at 45° with an initial speed of 30 m/s under Earth gravity. Predict the horizontal range.',
    hint: 'Use R = v₀²·sin(2θ)/g. At 45°, sin(2×45°) = sin(90°) = 1.',
    params: { v0: 30, angle: 45, gravity: 9.8 },
    targetKey: 'range',
    targetLabel: 'Range',
    targetUnit: 'm',
  },
  {
    id: 'proj-2',
    lab: 'projectile',
    title: 'Moon Shot',
    difficulty: 'Medium',
    description: 'On the Moon (g = 1.6 m/s²), launch a ball at 30° with 25 m/s. How far does it travel?',
    hint: 'Range scales as 1/g. Moon gravity is about 1/6th of Earth\'s.',
    params: { v0: 25, angle: 30, gravity: 1.6 },
    targetKey: 'range',
    targetLabel: 'Range',
    targetUnit: 'm',
  },
  {
    id: 'proj-3',
    lab: 'projectile',
    title: 'Peak Height',
    difficulty: 'Medium',
    description: 'Launch at 70° with 40 m/s under Earth gravity. Predict the maximum height reached.',
    hint: 'H = v₀²·sin²(θ) / 2g. A steep angle means more height but less range.',
    params: { v0: 40, angle: 70, gravity: 9.8 },
    targetKey: 'maxHeight',
    targetLabel: 'Max Height',
    targetUnit: 'm',
  },
  // ── Pendulum ─────────────────────────────────────────
  {
    id: 'pend-1',
    lab: 'pendulum',
    title: 'Grandfather Clock',
    difficulty: 'Easy',
    description: 'A pendulum of length 1 m swings on Earth. Predict its period in seconds.',
    hint: 'T = 2π√(L/g). A 1 m pendulum on Earth has a very famous period.',
    params: { length: 1.0, initAngle: 15, gravity: 9.8, damping: 0.0 },
    targetKey: 'period',
    targetLabel: 'Period',
    targetUnit: 's',
  },
  {
    id: 'pend-2',
    lab: 'pendulum',
    title: 'Mars Pendulum',
    difficulty: 'Medium',
    description: 'A 2 m pendulum swings on Mars (g = 3.72 m/s²). Predict the period.',
    hint: 'Period increases when gravity is weaker. T = 2π√(L/g).',
    params: { length: 2.0, initAngle: 20, gravity: 3.72, damping: 0.0 },
    targetKey: 'period',
    targetLabel: 'Period',
    targetUnit: 's',
  },
  {
    id: 'pend-3',
    lab: 'pendulum',
    title: 'Long Arm',
    difficulty: 'Hard',
    description: 'A 4.9 m pendulum with initial angle 45° swings under Earth gravity. Predict the period.',
    hint: 'T = 2π√(L/g). Note: 45° is outside the small-angle regime — the actual period is slightly longer.',
    params: { length: 4.9, initAngle: 45, gravity: 9.8, damping: 0.0 },
    targetKey: 'period',
    targetLabel: 'Period',
    targetUnit: 's',
  },
  // ── Spring ────────────────────────────────────────────
  {
    id: 'spring-1',
    lab: 'spring',
    title: 'Stiff Spring',
    difficulty: 'Easy',
    description: 'A 1 kg mass on a k = 100 N/m spring is displaced 0.3 m. Predict the oscillation period.',
    hint: 'T = 2π√(m/k). A stiffer spring means a shorter period.',
    params: { mass: 1.0, k: 100, x0: 0.3, b: 0.0 },
    targetKey: 'period',
    targetLabel: 'Period',
    targetUnit: 's',
  },
  {
    id: 'spring-2',
    lab: 'spring',
    title: 'Heavy Mass',
    difficulty: 'Medium',
    description: 'A 4 kg mass on a k = 25 N/m spring. Predict the natural frequency ω₀.',
    hint: 'ω₀ = √(k/m). Heavier mass → lower frequency.',
    params: { mass: 4.0, k: 25, x0: 0.5, b: 0.5 },
    targetKey: 'omega0',
    targetLabel: 'Natural Frequency ω₀',
    targetUnit: 'rad/s',
  },
  {
    id: 'spring-3',
    lab: 'spring',
    title: 'Find Critical Damping',
    difficulty: 'Hard',
    description: 'For k = 16 N/m, m = 1 kg: what damping coefficient b gives ζ = 1 (critical damping)?',
    hint: 'ζ = b/(2√km) = 1 → b = 2√(km). Solve for b.',
    params: { mass: 1.0, k: 16, x0: 0.4, b: 8.0 },
    targetKey: 'dampingRatio',
    targetLabel: 'Damping Ratio ζ',
    targetUnit: '',
  },
];

export const challengesByLab = {
  projectile: challenges.filter((c) => c.lab === 'projectile'),
  pendulum:   challenges.filter((c) => c.lab === 'pendulum'),
  spring:     challenges.filter((c) => c.lab === 'spring'),
};
