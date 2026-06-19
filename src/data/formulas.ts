export interface FormulaEntry {
  name: string;
  expr: string;
  desc: string;
  vars?: { s: string; m: string }[];
}

export interface FormulaGroup {
  topic: string;
  accent: string;    // Tailwind color key
  icon: string;
  formulas: FormulaEntry[];
}

export const formulaGroups: FormulaGroup[] = [
  {
    topic: 'Projectile Motion',
    accent: 'blue',
    icon: '↗',
    formulas: [
      { name: 'Range',            expr: 'R = v₀² · sin(2θ) / g',        desc: 'Horizontal distance at landing',     vars: [{ s: 'v₀', m: 'Initial speed (m/s)' }, { s: 'θ', m: 'Launch angle (°)' }, { s: 'g', m: 'Gravity (m/s²)' }] },
      { name: 'Max Height',       expr: 'H = v₀² · sin²(θ) / 2g',       desc: 'Peak vertical displacement',        vars: [] },
      { name: 'Flight Time',      expr: 'T = 2 · v₀ · sin(θ) / g',      desc: 'Total airborne duration',           vars: [] },
      { name: 'Horiz. Velocity',  expr: 'vₓ = v₀ · cos(θ)',             desc: 'Constant horizontal component',     vars: [] },
      { name: 'Vert. Velocity',   expr: 'vᵧ(t) = v₀sin(θ) − g·t',      desc: 'Vertical component over time',      vars: [] },
      { name: 'Position x(t)',    expr: 'x(t) = v₀·cos(θ)·t',           desc: 'Horizontal position at time t',     vars: [] },
      { name: 'Position y(t)',    expr: 'y(t) = v₀sin(θ)·t − ½g·t²',   desc: 'Vertical position at time t',       vars: [] },
    ],
  },
  {
    topic: 'Pendulum',
    accent: 'cyan',
    icon: '◌',
    formulas: [
      { name: 'Period (simple)',  expr: 'T = 2π√(L / g)',               desc: 'Small-angle approximation',         vars: [{ s: 'L', m: 'Length (m)' }, { s: 'g', m: 'Gravity (m/s²)' }] },
      { name: 'Frequency',        expr: 'f = 1/T = (1/2π)√(g/L)',       desc: 'Oscillations per second (Hz)',      vars: [] },
      { name: 'Angular Accel.',   expr: 'α = −(g/L)·sin(θ)',            desc: 'Exact nonlinear equation',          vars: [{ s: 'θ', m: 'Current angle (rad)' }] },
      { name: 'Energy (kinetic)', expr: 'KE = ½·m·L²·ω²',              desc: 'Kinetic energy of bob',             vars: [{ s: 'ω', m: 'Angular velocity (rad/s)' }] },
      { name: 'Energy (pot.)',    expr: 'PE = m·g·L·(1 − cosθ)',        desc: 'Gravitational potential energy',    vars: [] },
    ],
  },
  {
    topic: 'Spring Oscillation',
    accent: 'purple',
    icon: '⌀',
    formulas: [
      { name: "Hooke's Law",      expr: 'F = −kx',                       desc: 'Restoring force',                   vars: [{ s: 'k', m: 'Spring constant (N/m)' }, { s: 'x', m: 'Displacement (m)' }] },
      { name: 'Natural Freq.',    expr: 'ω₀ = √(k / m)',                 desc: 'Undamped angular frequency',        vars: [{ s: 'm', m: 'Mass (kg)' }] },
      { name: 'Period',           expr: 'T = 2π√(m / k)',                desc: 'Oscillation period (undamped)',     vars: [] },
      { name: 'Damping Ratio',    expr: 'ζ = b / (2√(km))',              desc: 'ζ<1 underdamped, ζ=1 critical',    vars: [{ s: 'b', m: 'Damping coeff. (N·s/m)' }] },
      { name: 'Damped Freq.',     expr: 'ω_d = ω₀√(1 − ζ²)',           desc: 'Effective frequency when damped',   vars: [] },
      { name: 'x(t) underdamped', expr: 'x(t) = x₀·e^(−ζω₀t)·cos(ω_d·t)', desc: 'Displacement over time',      vars: [{ s: 'x₀', m: 'Initial displacement (m)' }] },
    ],
  },
];
