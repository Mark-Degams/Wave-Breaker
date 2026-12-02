"use strict";

/* ===== PSO: tunes the three danger weights used by the route search =====
   Small budget on purpose: the map is 30 x 30 and every fitness test runs real searches. */

function randomFreeTile() {
  for (let k = 0; k < 200; k++) {
    const x = randInt(GRID), y = randInt(GRID);
    if (canBuild(x, y, 0)) return [x, y];
  }
  return null;
}

/* a short test game on the current map: the enemy uses minimax (depth 1); the test player spends its gold on
   random affordable towers at the start, then buys one of the 3 best-covering towers each wave.
   returns the average number of surviving enemies per wave */
function simulateGame(waves) {
  let towers = [];
  let gold = START_GOLD;
  let total = 0;
  const types = Object.keys(TOWER_TYPES).filter(id => !TOWER_TYPES[id].wall);
  for (let k = 0; k < 20; k++) {                            // starting purchases
    const affordable = types.filter(id => TOWER_TYPES[id].cost <= gold && !(TOWER_TYPES[id].max && ownedCount(towers, id) >= TOWER_TYPES[id].max));
    const tile = randomFreeTile();
    if (!affordable.length || !tile) break;
    const type = affordable[randInt(affordable.length)];
    towers.push([tile[0], tile[1], type, randInt(4)]);
    gold -= TOWER_TYPES[type].cost;
  }
  for (let wave = 0; wave < waves; wave++) {
    const route = enemyNode(towers, 1, -INF, INF, wave, true, gold).route;
    if (!route) continue;
    const options = towerCandidates(towers, route.path, wave, gold);
    const pick = options[randInt(Math.min(3, options.length))];
    if (pick) { towers = towers.concat([pick.tower]); gold -= pick.cost; }
    total += survivors(route, towers, wave);
    gold += WAVE_INCOME;
  }
  return total / waves;
}

/* returns the best fitness found; the best weights are saved in state.weights */
function runPSO() {
  useAlphaBeta = true;
  const PARTICLES = 4, ROUNDS = 3, GAMES = 1, WAVES = 3, MIN_W = 0.2, MAX_W = 15;
  const particles = [];
  let globalBest = null, globalFit = -1;

  // fitness = average survivors over a few short simulated games
  const fitness = weights => {
    state.weights = weights.slice();
    clearRouteCache();
    let sum = 0;
    for (let k = 0; k < GAMES; k++) sum += simulateGame(WAVES);
    return sum / GAMES;
  };

  // start: random particles
  for (let i = 0; i < PARTICLES; i++) {
    const x = [0, 1, 2].map(() => MIN_W + Math.random() * (MAX_W - MIN_W));
    const fit = fitness(x);
    particles.push({ x, v: [0, 0, 0], best: x.slice(), bestFit: fit });
    if (fit > globalFit) { globalFit = fit; globalBest = x.slice(); }
  }

  // each round: move every particle toward its own best and the group's best
  for (let round = 0; round < ROUNDS; round++) {
    for (const p of particles) {
      for (let j = 0; j < 3; j++) {
        p.v[j] = 0.7 * p.v[j]
               + 1.5 * Math.random() * (p.best[j] - p.x[j])
               + 1.5 * Math.random() * (globalBest[j] - p.x[j]);
        p.x[j] = Math.min(MAX_W, Math.max(MIN_W, p.x[j] + p.v[j]));
      }
      const fit = fitness(p.x);
      if (fit > p.bestFit) { p.bestFit = fit; p.best = p.x.slice(); }
      if (fit > globalFit) { globalFit = fit; globalBest = p.x.slice(); }
    }
  }

  state.weights = globalBest.map(w => +w.toFixed(2));
  clearRouteCache();
  return globalFit;
}