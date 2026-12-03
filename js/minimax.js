"use strict";

let useAlphaBeta = true;
let nodeCount = 0;

/* ===== Battle model ===== */

const isWallTower = t => !!TOWER_TYPES[t[2]].wall;
const ownedCount = (towers, type) => towers.filter(t => t[2] === type).length;

/* damage per tile from the area towers (circle and forward) on each path tile. Mud doubles it, forest halves it. */
function tileDamage(path, towers) {
  const area = towers.filter(t => !TOWER_TYPES[t[2]].single && !TOWER_TYPES[t[2]].wall);
  return path.map(tile => {
    const x = tileX(tile), y = tileY(tile), type = state.terrain[tile];
    const factor = type === MUD ? MUD_DAMAGE : type === FOREST ? FOREST_DAMAGE : 1;
    let sum = 0;
    for (const tower of area) if (inTowerRange(x, y, tower)) sum += factor * TOWER_TYPES[tower[2]].dmg;
    return sum;
  });
}

/* Thirst and hunger of an unobstructed walk along a path (no stalls): where it ends (-1 = never) and why.
   Cached per path array, because the AI asks about the same path many times. */
const meterCache = new WeakMap();
function pathMeters(path) {
  let m = meterCache.get(path);
  if (!m) {
    const { death, cause } = simulateMeters(path, null);
    m = { death, cause };
    meterCache.set(path, m);
  }
  return m;
}

/* Walks the whole wave tick by tick (enemy i enters the map at tick ceil(ENEMY_GAP x i) and walks 1 tile per tick).
   - every enemy carries its OWN thirst and hunger. Each tick it stands on a tile it loses that tile's drain
     (1, or 2 thirst in desert / 2 hunger in snow), then water / food refills the meter. A meter at 0 ends that enemy.
     Because the drain is per tick, an enemy waiting at a wall keeps draining: stall time is exact, not estimated.
   - area towers hurt every enemy standing on a tile they cover, once per tick (so waiting at a wall costs health)
   - snipers shoot every SNIPER_PERIOD ticks at the tankiest enemy (highest base health) in range
   - an enemy whose next tile is an unbroken wall stops and hits it every tick for WALL_HIT x the health it has left;
     the wall breaks at 0 hp, so tough enemies break it faster and a pile-up breaks it fastest
   returns { dead[i] = path index where it ended (-1 never), cause[i] = "tower" | "thirst" | "hunger" | "",
             exit[i] = tick it left the map (-1 never), trace[i][t] = path index at tick t,
             th[i][t], hu[i][t] = its meters at tick t (trace, th and hu only when asked), walls = [{ tile, hp }] } */
function simulateWave(path, towers, wave, wantTrace = false) {
  const last = path.length - 1, N = ENEMIES_PER_WAVE;
  const health = [];
  for (let i = 0; i < N; i++) health.push(enemyHealth(i, wave));
  const dmg = tileDamage(path, towers);
  const snipers = towers.filter(t => TOWER_TYPES[t[2]].single);

  const hp = new Map();                                       // path index -> wall hp left
  for (const t of towers) {
    if (!isWallTower(t)) continue;
    const k = path.indexOf(tileId(t[0], t[1]));
    if (k > 0) hp.set(k, t[4]);
  }

  const dead = new Array(N).fill(-1), exit = new Array(N).fill(-1), cause = new Array(N).fill("");

  if (!snipers.length && !hp.size && !wantTrace) {            // fast path: nobody ever waits, enemies are independent
    const meter = pathMeters(path);                           // so the meters only depend on the tile
    let total = 0;
    const cum = dmg.map(d => (total += d));
    for (let i = 0; i < N; i++) {
      let hit = -1;
      for (let k = 0; k <= last; k++) if (cum[k] >= health[i]) { hit = k; break; }
      if (meter.death >= 0 && (hit < 0 || meter.death <= hit)) { dead[i] = meter.death; cause[i] = meter.cause; }   // a tie goes to the meter
      else if (hit >= 0) { dead[i] = hit; cause[i] = "tower"; }
      else exit[i] = last + Math.ceil(ENEMY_GAP * i);
    }
    return { dead, cause, exit, trace: null, th: null, hu: null, walls: [] };
  }

  const pos = new Array(N).fill(-1), taken = new Array(N).fill(0);
  const thirst = new Array(N).fill(THIRST_MAX), hunger = new Array(N).fill(HUNGER_MAX);
  const start = health.map((_, i) => Math.ceil(ENEMY_GAP * i));
  const trace = wantTrace ? health.map(() => []) : null;
  const thTrace = wantTrace ? health.map(() => []) : null, huTrace = wantTrace ? health.map(() => []) : null;
  const solid = k => hp.has(k) && hp.get(k) > 0;

  for (let t = 0; t < 3000; t++) {
    let running = false;
    for (let i = 0; i < N; i++) {
      if (dead[i] >= 0 || exit[i] >= 0) continue;
      running = true;
      if (t < start[i]) continue;
      if (pos[i] < 0) pos[i] = 0;                             // entering the map costs nothing yet
      else {
        if (!solid(pos[i] + 1)) pos[i]++;                     // a wall in front: stay and attack below
        const type = state.terrain[path[pos[i]]];             // one tick on this tile, moving or waiting
        thirst[i] -= drainT(type); hunger[i] -= drainH(type);
        if (type === WATER) thirst[i] = THIRST_MAX;
        if (type === FOOD) hunger[i] = HUNGER_MAX;
        if (thirst[i] <= 0 || hunger[i] <= 0) {
          dead[i] = pos[i]; cause[i] = thirst[i] <= 0 ? "thirst" : "hunger";
          continue;
        }
      }
      taken[i] += dmg[pos[i]];
      if (health[i] - taken[i] <= 0) { dead[i] = pos[i]; cause[i] = "tower"; }
    }
    if (t % SNIPER_PERIOD === 0) {
      for (const sniper of snipers) {
        let target = -1, most = 0;
        for (let i = 0; i < N; i++) {
          if (dead[i] >= 0 || exit[i] >= 0 || pos[i] < 0) continue;
          if (!inTowerRange(tileX(path[pos[i]]), tileY(path[pos[i]]), sniper)) continue;
          if (health[i] > most) { most = health[i]; target = i; }
        }
        if (target >= 0) {
          taken[target] += TOWER_TYPES[sniper[2]].dmg;
          if (health[target] - taken[target] <= 0) { dead[target] = pos[target]; cause[target] = "tower"; }
        }
      }
    }
    for (let i = 0; i < N; i++) {                             // enemies stopped by a wall hit it
      if (dead[i] >= 0 || exit[i] >= 0 || pos[i] < 0 || pos[i] >= last || !solid(pos[i] + 1)) continue;
      hp.set(pos[i] + 1, hp.get(pos[i] + 1) - Math.max(1, WALL_HIT * (health[i] - taken[i])));
    }
    for (let i = 0; i < N; i++) if (dead[i] < 0 && exit[i] < 0 && pos[i] === last) exit[i] = t;
    if (trace) for (let i = 0; i < N; i++) {
      trace[i].push(pos[i]);
      thTrace[i].push(Math.max(0, thirst[i])); huTrace[i].push(Math.max(0, hunger[i]));
    }
    if (!running) break;
  }
  return { dead, cause, exit, trace, th: thTrace, hu: huTrace, walls: [...hp].map(([k, left]) => ({ tile: path[k], hp: left })) };
}

/* how many of the 10 enemies leave the map alive on this route (towers, walls, thirst and hunger all count) */
function survivors(route, towers, wave) {
  return simulateWave(route.path, towers, wave).dead.filter(d => d < 0).length;
}

/* ===== The player's possible moves: a tower type, a spot and a facing =====
   For every shooting tower the player can afford (and is still allowed to build), the spots covering the most route tiles.
   Walls are not part of the AI's model of the player, but the AI does see the walls that already stand. */
function towerCandidates(towers, path, wave, gold, perType = PER_TYPE_TOP) {
  const onRoute = new Set(path);
  const taken = new Set(towers.map(t => tileId(t[0], t[1])));
  const out = [];

  for (const [type, def] of Object.entries(TOWER_TYPES)) {
    if (def.cost > gold || def.wall || (def.max && ownedCount(towers, type) >= def.max)) continue;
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