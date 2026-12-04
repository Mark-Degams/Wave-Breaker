"use strict";

/* PSO tunes the AI against the scripted bots: the fitness of a parameter set is how close the bots' win rate comes to the
   difficulty's target (85% Easy, 55% Normal, 25% Hard). Every particle plays the same seeded maps, so scores compare fairly. */
const PSO_DIMS = [
  ["w1", 0.2, 15], ["w2", 0.2, 15], ["w3", 0.2, 15],
  ["overlap", 0, 15], ["heat", 0, 8], ["guess", 0, 1],
  ["pSniper", 0.5, 6], ["pCannon", 0.5, 6], ["pPost", 0.5, 6], ["splitFrom", 0, 5]
];

const aiFromVector = x => {
  const ai = {};
  PSO_DIMS.forEach(([key], i) => { ai[key] = key === "splitFrom" ? Math.round(x[i]) : +x[i].toFixed(2); });
  return ai;
};
const vectorFromAi = ai => PSO_DIMS.map(([key]) => ai[key]);

function evaluateAi(depth, ai, games, seedBase) {
  const saved = AI_PRESETS[depth];
  AI_PRESETS[depth] = ai;
  try {
    const r = winRate(depth, games, seedBase);
    return { fit: -Math.abs(r.rate - WIN_TARGET[depth]), rate: r.rate };
  } finally { AI_PRESETS[depth] = saved; }
}

function createSwarm(depth, particles, start) {
  const swarm = { depth, round: -1, index: 0, best: null, bestFit: -INF, bestRate: 0, particles: [] };
  for (let i = 0; i < particles; i++) {
    const x = PSO_DIMS.map(([, lo, hi]) => lo + Math.random() * (hi - lo));
    if (i === 0 && start) x.splice(0, x.length, ...vectorFromAi(start));
    swarm.particles.push({ x, v: PSO_DIMS.map(() => 0), best: x.slice(), bestFit: -INF });
  }
  return swarm;
}

/* evaluates the next particle; returns false once all rounds are done */
function stepSwarm(swarm, rounds, games, seedBase) {
  if (swarm.round >= rounds) return false;
  const p = swarm.particles[swarm.index];
  if (swarm.round >= 0) {
    PSO_DIMS.forEach(([, lo, hi], j) => {
      p.v[j] = 0.7 * p.v[j] + 1.5 * Math.random() * (p.best[j] - p.x[j]) + 1.5 * Math.random() * (swarm.best[j] - p.x[j]);
      p.x[j] = Math.min(hi, Math.max(lo, p.x[j] + p.v[j]));
    });
  }
  const { fit, rate } = evaluateAi(swarm.depth, aiFromVector(p.x), games, seedBase);
  if (fit > p.bestFit) { p.bestFit = fit; p.best = p.x.slice(); }
  if (fit > swarm.bestFit) { swarm.bestFit = fit; swarm.best = p.x.slice(); swarm.bestRate = rate; }
  if (++swarm.index >= swarm.particles.length) { swarm.index = 0; swarm.round++; }
  return swarm.round < rounds;
}

/* browser version: yields between evaluations so the page stays responsive */
async function runPSO({ depth, particles = 4, rounds = 2, games = 2, onProgress }) {
  const swarm = createSwarm(depth, particles, AI_PRESETS[depth]);
  const total = particles * (rounds + 1);
  let done = 0, seed = Math.floor(Math.random() * 1e6);
  while (stepSwarm(swarm, rounds, games, seed)) {
    if (onProgress) onProgress(++done, total, swarm);
    await new Promise(r => setTimeout(r, 0));
  }
  AI_PRESETS[depth] = aiFromVector(swarm.best);
  return { ai: AI_PRESETS[depth], rate: swarm.bestRate, fit: swarm.bestFit };
}