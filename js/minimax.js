"use strict";

let useAlphaBeta = true;
let nodeCount = 0;

const makeTower = (x, y, type, dir, paid = 0) => [x, y, type, dir, TOWER_TYPES[type].hp, paid];

function towerPrice(type, towers = state.towers) {
  const def = TOWER_TYPES[type];
  return def.wall ? def.cost : Math.round(def.cost * (1 + PRICE_STEP * ownedCount(towers, type)));
}

/* what the AI expects the player to do, learned from what the player actually bought after each route lock */
function freshModel() { return { waves: 0, total: 0, bought: 0, counts: { post: 0, watch: 0, cannon: 0, sniper: 0, wall: 0, medic: 0 } }; }

function observePlayer(bought) {
  const m = state.model;
  m.waves++;
  m.bought += bought.length;
  for (const type of bought) { m.counts[type]++; m.total++; }
}

function modelReplies() {
  const m = state.model, all = Object.keys(TOWER_TYPES);
  if (!m || m.waves < 2 || !m.total) return { types: all.filter(t => !TOWER_TYPES[t].wall), count: 1 };
  const ranked = all.filter(t => m.counts[t] > 0).sort((a, b) => m.counts[b] - m.counts[a]);
  const types = ranked.filter((t, i) => i < 2 || m.counts[t] / m.total >= 0.12);
  return { types, count: Math.max(1, Math.min(3, Math.round(m.bought / m.waves))) };
}

/* best spots for each tower type against a set of paths (a tile used by two squads counts twice) */
function rankSpots(towers, paths, wave, limit) {
  const onPath = new Set(), weight = new Map();
  for (const p of paths) for (const tile of p) { onPath.add(tile); weight.set(tile, (weight.get(tile) || 0) + 1); }
  const taken = new Set(towers.map(t => tileId(t[0], t[1])));
  const out = {};

  for (const [type, def] of Object.entries(TOWER_TYPES)) {
    out[type] = [];
    if (def.support) continue;
    if (def.wall) {
      for (const p of paths) {
        for (const frac of [0.3, 0.5, 0.7]) {
          const tile = p[Math.floor(p.length * frac)], x = tileX(tile), y = tileY(tile);
          if (taken.has(tile) || !canBuild(x, y, wave, true) || out[type].some(s => s.tower[0] === x && s.tower[1] === y)) continue;
          out[type].push({ tower: makeTower(x, y, type, 0), count: weight.get(tile) });
        }
      }
      continue;
    }
    const coverage = new Map();
    for (const dir of def.shape === "forward" ? [0, 1, 2, 3] : [0]) {
      for (const [tile, w] of weight) {
        const x = tileX(tile), y = tileY(tile);
        for (const [dx, dy] of FT[type][dir].list) {
          const sx = x - dx, sy = y - dy;
          if (!inBounds(sx, sy)) continue;
          const key = tileId(sx, sy) * 4 + dir;
          coverage.set(key, (coverage.get(key) || 0) + w);
        }
      }
    }
    const ranked = [...coverage].sort((a, b) => b[1] - a[1]);
    for (const [key, count] of ranked) {
      if (out[type].length >= limit) break;
      const spot = Math.floor(key / 4), dir = key % 4, x = tileX(spot), y = tileY(spot);
      if (onPath.has(spot) || taken.has(spot) || !canBuild(x, y, wave)) continue;
      out[type].push({ tower: makeTower(x, y, type, dir), count });
    }
  }
  return out;
}

/* the player's possible replies: first purchase per type and spot, then greedy extra purchases up to what the model expects */
function replyOptions(towers, paths, wave, gold, perType) {
  const { types, count } = modelReplies();
  const spots = rankSpots(towers, paths, wave, perType + 2);
  const canBuy = (type, owned, left) => {
    const def = TOWER_TYPES[type];
    return !(def.max && ownedCount(owned, type) >= def.max) && towerPrice(type, owned) <= left;
  };
  const options = [];
  for (const type of types) {
    spots[type].slice(0, perType).forEach(s => {
      if (!canBuy(type, towers, gold)) return;
      let owned = towers.concat([s.tower]), left = gold - towerPrice(type, towers);
      const add = [s.tower], used = new Set([tileId(s.tower[0], s.tower[1])]);
      for (let extra = 1; extra < count; extra++) {
        let best = null;
        for (const t2 of types) for (const c of spots[t2]) {
          if (used.has(tileId(c.tower[0], c.tower[1])) || !canBuy(t2, owned, left)) continue;
          if (!best || c.count > best.count) best = { ...c, type: t2 };
        }
        if (!best) break;
        left -= towerPrice(best.type, owned);
        owned = owned.concat([best.tower]); add.push(best.tower);
        used.add(tileId(best.tower[0], best.tower[1]));
      }
      options.push({ add, cost: gold - left });
    });
  }
  if (!options.length) options.push({ add: [], cost: 0 });
  return options;
}

function planOptions(towers, wave, top) {
  const spawn = spawnTile(wave), squads = squadCount(wave);
  const base = top ? routes(towers, spawn, MAX_ROUTES)
                   : routes(towers, spawn, DEEP_ROUTES, [0, Math.max(state.ai.w1, state.ai.w2, state.ai.w3)]);
  if (!base.length) return [];
  if (squads === 1) return base.map(r => ({ routes: [r] }));
  return base.slice(0, top ? SQUAD_BEAM_TOP : SQUAD_BEAM_DEEP).map(r => derivePlan(towers, spawn, r, base, squads, top));
}

/* enemy = MAX (picks a plan: one route per squad), player = MIN (buys towers). The next wave's spawn and weather are known. */
function enemyNode(towers, depth, alpha, beta, wave, top = false, gold = state.gold) {
  nodeCount++;
  return withWeather(wave, () => {
    const options = planOptions(towers, wave, top);
    if (!options.length) return { value: 0, plan: null };
    let best = -INF, bestPlan = options[0];
    for (const plan of options) {
      const value = playerNode(towers, plan, depth, alpha, beta, wave, top, gold);
      if (value > best) { best = value; bestPlan = plan; }
      if (useAlphaBeta) {
        alpha = Math.max(alpha, best);
        if (alpha >= beta) break;
      }
    }
    return { value: best, plan: bestPlan };
  });
}

function playerNode(towers, plan, depth, alpha, beta, wave, top, gold) {
  nodeCount++;
  let best = INF;
  const paths = plan.routes.map(r => r.path);
  const options = replyOptions(towers, paths, wave, gold, top && depth < 3 ? PER_TYPE_TOP : PER_TYPE_DEEP);
  const before = survivors(plan, towers, wave);
  const g = state.ai.guess;

  for (const option of options) {
    const next = option.add.length ? towers.concat(option.add) : towers;
    const gain = (1 - g) * survivors(plan, next, wave) + g * before;
    let value = gain;
    if (depth > 1 && wave + 1 < MAX_WAVES) {
      const d = FUTURE_DISCOUNT, nextGold = gold - option.cost + DIFFICULTY[state.depth].income;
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

function decide(towers, depth, alphaBeta, wave, gold = state.gold) {
  useAlphaBeta = alphaBeta;
  nodeCount = 0;
  clearRouteCache();
  const t0 = performance.now();
  const result = enemyNode(towers, depth, -INF, INF, wave, true, gold);
  return { plan: result.plan, value: result.value, nodes: nodeCount, ms: performance.now() - t0 };
}