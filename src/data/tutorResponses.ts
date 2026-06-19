interface Rule {
  keywords: string[];
  contexts?: string[];
  responses: string[];
}

const RULES: Rule[] = [
  // ── Projectile ───────────────────────────────────────
  {
    keywords: ['range', 'how far', 'distance', 'land'],
    contexts: ['projectile'],
    responses: [
      "The range is R = v₀²·sin(2θ) / g. Notice it depends on sin(2θ), which means 30° and 60° give the same range! The maximum range always occurs at **45°**.",
      "Range is maximized at 45°. Try setting the angle to 45° and compare it to 30° or 60° — you'll see they're symmetric around the peak.",
    ],
  },
  {
    keywords: ['angle', 'optimal', 'best', 'maximum range'],
    contexts: ['projectile'],
    responses: [
      "The optimal launch angle for maximum range on flat ground is **45°**. This comes from maximizing sin(2θ) — which peaks when 2θ = 90°, so θ = 45°.",
      "45° gives maximum range because it perfectly balances horizontal speed and time in the air. Steeper angles go higher but fall in the same spot; shallower angles travel faster but hit sooner.",
    ],
  },
  {
    keywords: ['height', 'how high', 'peak', 'maximum height', 'apex'],
    contexts: ['projectile'],
    responses: [
      "Max height H = v₀²·sin²(θ) / 2g. The height depends on the **vertical** component of velocity (v₀·sinθ), not horizontal. A 90° launch gives the greatest height but zero range.",
    ],
  },
  {
    keywords: ['time', 'flight', 'duration', 'long'],
    contexts: ['projectile'],
    responses: [
      "Flight time T = 2·v₀·sin(θ) / g. It doubles if you double initial speed, and is shorter on planets with higher gravity. It only depends on the vertical motion.",
    ],
  },
  {
    keywords: ['gravity', 'moon', 'planet', 'mars'],
    contexts: ['projectile'],
    responses: [
      "Try setting gravity to 1.6 m/s² (the Moon's gravity)! Objects travel roughly **6× further** on the Moon compared to Earth for the same launch. The range scales as 1/g.",
    ],
  },
  // ── Pendulum ─────────────────────────────────────────
  {
    keywords: ['period', 'how long', 'swing', 'time'],
    contexts: ['pendulum'],
    responses: [
      "The period T = 2π√(L/g). It depends on length and gravity **only** — not on the mass or initial angle (for small angles). This is why pendulum clocks work!",
      "Doubling the length increases the period by √2 ≈ 1.41, not 2. So you'd need a pendulum 4× longer to double the period.",
    ],
  },
  {
    keywords: ['length', 'longer', 'shorter', 'longer pendulum'],
    contexts: ['pendulum'],
    responses: [
      "Period scales as √L. A 4 m pendulum swings twice as slowly as a 1 m pendulum. Grandfather clocks use a 1 m pendulum for a period of almost exactly 2 seconds.",
    ],
  },
  {
    keywords: ['damping', 'friction', 'slow down', 'stop', 'decay'],
    contexts: ['pendulum'],
    responses: [
      "The damping parameter b controls how quickly energy is lost. Real pendulums lose energy to air resistance and pivot friction. At high damping (b > 2), the pendulum barely oscillates and just creeps back to center.",
    ],
  },
  {
    keywords: ['energy', 'kinetic', 'potential'],
    contexts: ['pendulum'],
    responses: [
      "A pendulum continuously converts PE (at the peaks) to KE (at the bottom). At the lowest point, all energy is kinetic — maximum speed. At the peaks, all energy is potential — momentarily stationary.",
    ],
  },
  // ── Spring ────────────────────────────────────────────
  {
    keywords: ['spring constant', 'stiff', 'k value', 'hooke'],
    contexts: ['spring'],
    responses: [
      "Hooke's Law: F = −kx. A higher k means a stiffer spring. Stiffer springs oscillate faster (higher ω₀ = √(k/m)). Try increasing k and watch the period decrease.",
    ],
  },
  {
    keywords: ['damping', 'critical', 'overdamped', 'underdamped', 'zeta', 'ζ'],
    contexts: ['spring'],
    responses: [
      "The damping ratio ζ = b/(2√km) determines the regime:\n• ζ < 1 → underdamped (oscillates with decaying amplitude)\n• ζ = 1 → critically damped (returns to rest fastest with no overshoot)\n• ζ > 1 → overdamped (slowly creeps back, no oscillation)",
      "Try setting b high enough to reach ζ ≥ 1 — you'll see the spring stop oscillating and just decay smoothly. Critically damped systems are used in car suspensions and door hinges.",
    ],
  },
  {
    keywords: ['frequency', 'fast', 'slow', 'oscillate'],
    contexts: ['spring'],
    responses: [
      "Natural frequency ω₀ = √(k/m). Period = 2π/ω₀ = 2π√(m/k). A heavier mass oscillates more slowly; a stiffer spring oscillates faster. These two effects compete!",
    ],
  },
  {
    keywords: ['mass', 'heavy', 'light', 'weight'],
    contexts: ['spring'],
    responses: [
      "Increasing mass slows oscillation (T ∝ √m). The spring must accelerate more inertia for the same force. Try quadrupling the mass — the period exactly doubles.",
    ],
  },
  // ── General physics ───────────────────────────────────
  {
    keywords: ['formula', 'equation', 'formula sheet', 'equation sheet'],
    responses: [
      "Check the **Formulas** page in the sidebar — all equations are listed with variable definitions. You can also see the relevant formulas in each simulator's controls panel.",
    ],
  },
  {
    keywords: ['save', 'export', 'download', 'pdf', 'csv'],
    responses: [
      "Use the **Export** button in the Results section to download a PDF report or CSV data. You can view all saved experiments in the **History** page.",
    ],
  },
  {
    keywords: ['challenge', 'quiz', 'test', 'predict'],
    responses: [
      "Head to the **Challenges** page to test your physics intuition! You'll predict outcomes before running simulations and get scored on your accuracy.",
    ],
  },
  {
    keywords: ['runge kutta', 'rk4', 'numerical', 'integration'],
    responses: [
      "The pendulum simulator uses 4th-order Runge-Kutta (RK4) integration — one of the most accurate numerical ODE solvers. It solves the *exact* nonlinear equation α = −(g/L)sin(θ), not just the small-angle approximation.",
    ],
  },
  {
    keywords: ['hello', 'hi', 'hey', 'help', 'start'],
    responses: [
      "Hello! I can help you understand the physics behind any simulation. Try asking about:\n• How to maximize range in projectile motion\n• Why pendulum period is independent of mass\n• What damping ratio means in spring oscillation",
    ],
  },
];

const FALLBACKS = [
  "That's a great question! Try adjusting the sliders and observe how the results change — the best way to understand physics is through experimentation.",
  "I'm not sure I caught that. Could you rephrase? You can ask about formulas, how parameters affect outcomes, or what your results mean.",
  "Interesting! The best way to explore that is to run the simulation and vary one parameter at a time while keeping others constant — that's the scientific method in action.",
  "Try the **Formulas** page for a complete equation reference, or ask me something more specific like 'why does angle affect range?' or 'what is damping ratio?'",
];

export function getMockReply(input: string, context: string): string {
  const lower = input.toLowerCase();

  for (const rule of RULES) {
    const ctxOk = !rule.contexts || rule.contexts.includes(context);
    const kwOk  = rule.keywords.some((kw) => lower.includes(kw));
    if (ctxOk && kwOk) {
      return rule.responses[Math.floor(Math.random() * rule.responses.length)];
    }
  }

  return FALLBACKS[Math.floor(Math.random() * FALLBACKS.length)];
}

export const QUICK_PROMPTS: Record<string, string[]> = {
  projectile: [
    'What angle gives maximum range?',
    'How does gravity affect flight time?',
    'Explain the range formula',
  ],
  pendulum: [
    'Why is period independent of mass?',
    'How does length affect period?',
    'What does damping do?',
  ],
  spring: [
    'What is critical damping?',
    'How does spring constant affect frequency?',
    "Explain Hooke's Law",
  ],
  general: [
    'How do I save experiments?',
    'What are the challenge modes?',
    'Where are the formula sheets?',
  ],
};
