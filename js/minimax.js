"use strict";

let useAlphaBeta = true;
let nodeCount = 0;

/* ===== Battle model ===== */

/* damage every enemy has taken after each tile of the path, from the area towers
   (circle and forward). Mud doubles it, forest halves it. */
function damageAlong(path, towers) {
  const area = towers.filter(t => !TOWER_TYPES[t[2]].single);
  const cumulative = [];
  let total = 0;
  for (const tile of path) {
    const x = tileX(tile), y = tileY(tile);
    const type = state.terrain[tile];
    const factor = type === MUD ? MUD_DAMAGE : type === FOREST ? FOREST_DAMAGE : 1;
    for (const tower of area) {
      if (inTowerRange(x, y, tower)) total += factor * TOWER_TYPES[tower[2]].dmg;
    }
    cumulative.push(total);
  }
  return cumulative;
}

/* walks the whole wave and returns, for each enemy, the path index where it dies (-1 = never).
   Enemy i is on path tile floor(t - ENEMY_GAP x i) at step t.
   Snipers shoot every SNIPER_PERIOD steps at the tankiest enemy (highest base health) inside their range. */
function simulateWave(path, towers, wave) {
  const last = path.length - 1;
  const cum = damageAlong(path, towers);
  const health = [], dead = new Array(ENEMIES_PER_WAVE).fill(-1);
  for (let i = 0; i < ENEMIES_PER_WAVE; i++) health.push(enemyHealth(i, wave));

  const snipers = towers.filter(t => TOWER_TYPES[t[2]].single);
  if (!snipers.length) {                                     // area towers only: no enemy affects another
    for (let i = 0; i < ENEMIES_PER_WAVE; i++) {
      for (let k = 0; k <= last; k++) if (cum[k] >= health[i]) { dead[i] = k; break; }
    }
    return dead;
  }

  const hit = new Array(ENEMIES_PER_WAVE).fill(0);           // sniper damage taken so far
  const steps = Math.ceil(last + ENEMY_GAP * (ENEMIES_PER_WAVE - 1)) + 1;
  for (let t = 0; t <= steps; t++) {
    for (let i = 0; i < ENEMIES_PER_WAVE; i++) {             // area damage first
      if (dead[i] >= 0) continue;
      const k = Math.floor(t - ENEMY_GAP * i);
      if (k >= 0 && k <= last && health[i] - cum[k] - hit[i] <= 0) dead[i] = k;
    }
    if (t % SNIPER_PERIOD) continue;
    for (const sniper of snipers) {
      let target = -1, targetK = 0, most = 0;
      for (let i = 0; i < ENEMIES_PER_WAVE; i++) {
        if (dead[i] >= 0) continue;
        const k = Math.floor(t - ENEMY_GAP * i);
        if (k < 0 || k > last || !inTowerRange(tileX(path[k]), tileY(path[k]), sniper)) continue;
        if (health[i] > most) { most = health[i]; target = i; targetK = k; }   // the tankiest, and it stays the target until dead
      }
      if (target >= 0) {
        hit[target] += TOWER_TYPES[sniper[2]].dmg;
        if (health[target] - cum[targetK] - hit[target] <= 0) dead[target] = targetK;
      }
    }
  }
  return dead;
}

/* how many of the 10 enemies leave the map alive on this route.
   A route that runs out of water or food kills the whole wave: 0 survivors. */
function survivors(route, towers, wave) {
  if (route.death >= 0) return 0;
  return simulateWave(route.path, towers, wave).filter(d => d < 0).length;
}

/* ===== The player's possible moves: a tower type, a spot and a facing =====
   For every type the player can afford, the spots that cover the most route tiles. */
function towerCandidates(towers, path, wave, gold, perType = PER_TYPE_TOP) {
  const onRoute = new Set(path);
  const taken = new Set(towers.map(t => tileId(t[0], t[1])));
  const out = [];

  for (const [type, def] of Object.entries(TOWER_TYPES)) {
    if (def.cost > gold) continue;
    const coverage = new Map();                              // spot * 4 + facing -> route tiles covered
    for (const dir of def.shape === "forward" ? [0, 1, 2, 3] : [0]) {
      for (const tile of path) {
        const x = tileX(tile), y = tileY(tile);
        for (const [dx, dy] of FOOT[type][dir].list) {
          const sx = x - dx, sy = y - dy;
          if (!inBounds(sx, sy)) continue;
          const key = tileId(sx, sy) * 4 + dir;
          coverage.set(key, (coverage.get(key) || 0) + 1);
        }
      }
    }
    const ranked = [...coverage].sort((a, b) => b[1] - a[1]);
    let picked = 0;
    for (const [key, count] of ranked) {
      if (picked >= perType) break;
      const spot = Math.floor(key / 4), dir = key % 4, x = tileX(spot), y = tileY(spot);
      if (onRoute.has(spot) || taken.has(spot) || !canBuild(x, y, wave)) continue;
      out.push({ tower: [x, y, type, dir], cost: def.cost, count });
      picked++;
    }
  }
  return out;
}

/* ===== Minimax with alpha-beta pruning =====
   enemy  = MAX (wants the most survivors, picks a route)
   player = MIN (wants the fewest survivors, buys one tower with the gold it has)
   The next wave's spawn is already known, so lookahead uses spawnTile(wave + 1).
   Deeper plies use fewer routes and tower replies so depth 3 stays playable.     */
function enemyNode(towers, depth, alpha, beta, wave, top = false, gold = state.gold) {
  nodeCount++;
  const weights = top ? [0, ...state.weights] : [0, Math.max(...state.weights)];
  const options = routes(towers, spawnTile(wave), top ? MAX_ROUTES : DEEP_ROUTES, weights);
  if (!options.length) return { value: 0, route: null };
  let best = -INF, bestRoute = options[0];

  for (const route of options) {
    const value = playerNode(towers, route, depth, alpha, beta, wave, top, gold);
    if (value > best) { best = value; bestRoute = route; }
    if (useAlphaBeta) {
      alpha = Math.max(alpha, best);
      if (alpha >= beta) break;
    }
  }
  return { value: best, route: bestRoute };
}

function playerNode(towers, route, depth, alpha, beta, wave, top, gold) {
  nodeCount++;
  let best = INF;
  const options = towerCandidates(towers, route.path, wave, gold, top && depth < 3 ? PER_TYPE_TOP : PER_TYPE_DEEP);
  if (!options.length) options.push({ tower: null, cost: 0 });   // nothing affordable: save the gold
  const before = survivors(route, towers, wave);                 // survivors against the towers that already stand

  for (const option of options) {
    const next = option.tower ? towers.concat([option.tower]) : towers;
    const after = survivors(route, next, wave);
    // the player is blind to the route, so part of the score ignores the reply tower:
    // a route that walks into standing defenses is never rescued by "the player would have covered it anyway"
    const gain = (1 - GUESS_BLEND) * after + GUESS_BLEND * before;
    let value = gain;
    if (depth > 1 && wave + 1 < MAX_WAVES) {
      const d = FUTURE_DISCOUNT;
      const nextGold = gold - option.cost + WAVE_INCOME;
      value = gain + d * enemyNode(next, depth - 1, (alpha - gain) / d, (beta - gain) / d, wave + 1, false, nextGold).value;
    }
    best = Math.min(best, value);
    if (useAlphaBeta) {
      beta = Math.min(beta, best);
      if (alpha >= beta) break;
    }
  }
  return best;
}

/* the enemy's decision for one wave, with search statistics */
function decide(towers, depth, alphaBeta, wave, gold = state.gold) {
  useAlphaBeta = alphaBeta;
  nodeCount = 0;
  clearRouteCache();                                // fair timing for the with / without comparison
  const t0 = performance.now();
  const result = enemyNode(towers, depth, -INF, INF, wave, true, gold);
  return { route: result.route, value: result.value, nodes: nodeCount, ms: performance.now() - t0 };
}