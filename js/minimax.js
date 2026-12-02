"use strict";

let useAlphaBeta = true;
let nodeCount = 0;

/* ===== Evaluation ===== */

/* damage an enemy has taken after each tile of the path */
function damageAlong(path, towers) {
  const cumulative = [];
  let total = 0;
  for (const tile of path) {
    const x = tileX(tile), y = tileY(tile);
    const type = state.terrain[tile];
    const factor = type === MUD ? MUD_DAMAGE : type === FOREST ? FOREST_DAMAGE : 1;   // mud: double, forest: half
    for (const tower of towers) {
      if (inTowerRange(x, y, tower)) total += factor * TOWER_DAMAGE;
    }
    cumulative.push(total);
  }
  return cumulative;
}

/* how many of the 10 enemies leave the map alive on this route.
   A route that runs out of water or food kills the whole wave: 0 survivors. */
function survivors(route, towers, wave) {
  if (route.death >= 0) return 0;
  const damage = damageAlong(route.path, towers);
  const total = damage[damage.length - 1];
  let alive = 0;
  for (let i = 0; i < ENEMIES_PER_WAVE; i++) {
    if (enemyHealth(i, wave) > total) alive++;
  }
  return alive;
}

/* ===== The player's possible moves: the tiles that cover the most route tiles ===== */
function towerCandidates(towers, path, wave, limit = TOWER_CANDIDATES) {
  const onRoute = new Set(path);
  const coverage = new Map();
  const r = TOWER_RANGE;

  for (const tile of path) {
    const x = tileX(tile), y = tileY(tile);
    for (let ty = Math.max(0, y - r); ty <= Math.min(GRID - 1, y + r); ty++) {
      for (let tx = Math.max(0, x - r); tx <= Math.min(GRID - 1, x + r); tx++) {
        const spot = tileId(tx, ty);
        if (distSq(tx, ty, x, y) > r * r || coverage.get(spot) === -1) continue;
        if (!canBuild(tx, ty, wave) || onRoute.has(spot) || towers.some(t => t[0] === tx && t[1] === ty)) {
          coverage.set(spot, -1);                            // never buildable
          continue;
        }
        coverage.set(spot, (coverage.get(spot) || 0) + 1);
      }
    }
  }

  return [...coverage]
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([spot]) => [tileX(spot), tileY(spot)]);
}

/* ===== Minimax with alpha-beta pruning =====
   enemy  = MAX (wants the most survivors, picks a route)
   player = MIN (wants the fewest survivors, picks a tower)
   The next wave's spawn is already known, so lookahead uses spawnTile(wave + 1).
   Deeper plies use fewer routes and tower replies so depth 3 stays playable.     */
function enemyNode(towers, depth, alpha, beta, wave, top = false) {
  nodeCount++;
  const weights = top ? [0, ...state.weights] : [0, Math.max(...state.weights)];
  const options = routes(towers, spawnTile(wave), top ? MAX_ROUTES : DEEP_ROUTES, weights);
  if (!options.length) return { value: 0, route: null };
  let best = -INF, bestRoute = options[0];

  for (const route of options) {
    const value = playerNode(towers, route, depth, alpha, beta, wave, top);
    if (value > best) { best = value; bestRoute = route; }
    if (useAlphaBeta) {
      alpha = Math.max(alpha, best);
      if (alpha >= beta) break;
    }
  }
  return { value: best, route: bestRoute };
}

function playerNode(towers, route, depth, alpha, beta, wave, top) {
  nodeCount++;
  let best = INF;
  const options = towerCandidates(towers, route.path, wave, top ? TOWER_CANDIDATES : DEEP_TOWERS);
  if (!options.length) options.push(null);          // no tower possible: skip
  const before = survivors(route, towers, wave);    // survivors against the towers that already stand

  for (const tower of options) {
    const next = tower ? towers.concat([tower]) : towers;
    const after = survivors(route, next, wave);
    // the player is blind to the route, so part of the score ignores the reply tower:
    // a route that walks into standing defenses is never rescued by "the player would have covered it anyway"
    const gain = (1 - GUESS_BLEND) * after + GUESS_BLEND * before;
    let value = gain;
    if (depth > 1 && wave + 1 < MAX_WAVES) {
      const d = FUTURE_DISCOUNT;
      value = gain + d * enemyNode(next, depth - 1, (alpha - gain) / d, (beta - gain) / d, wave + 1, false).value;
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
function decide(towers, depth, alphaBeta, wave) {
  useAlphaBeta = alphaBeta;
  nodeCount = 0;
  clearRouteCache();                                // fair timing for the with / without comparison
  const t0 = performance.now();
  const result = enemyNode(towers, depth, -INF, INF, wave, true);
  return { route: result.route, value: result.value, nodes: nodeCount, ms: performance.now() - t0 };
}