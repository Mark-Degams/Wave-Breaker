"use strict";

/* ============================================================
   PATHFINDING: heap, Dijkstra/A*, meter-aware route planning, squad routes
   ============================================================ */

class MinHeap {
  constructor() { this.k = []; this.v = []; this.topKey = 0; }
  get size() { return this.k.length; }
  push(key, val) {
    const k = this.k, v = this.v;
    let i = k.length;
    k.push(key); v.push(val);
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (k[p] <= key) break;
      k[i] = k[p]; v[i] = v[p]; i = p;
    }
    k[i] = key; v[i] = val;
  }
  pop() {
    const k = this.k, v = this.v;
    const val = v[0];
    this.topKey = k[0];
    const lk = k.pop(), lv = v.pop(), n = k.length;
    if (n > 0) {
      let i = 0;
      for (;;) {
        let c = 2 * i + 1;
        if (c >= n) break;
        if (c + 1 < n && k[c + 1] < k[c]) c++;
        if (k[c] >= lk) break;
        k[i] = k[c]; v[i] = v[c]; i = c;
      }
      k[i] = lk; v[i] = lv;
    }
    return val;
  }
}

const onBorder = id => {
  const x = tileX(id), y = tileY(id);
  return x === 0 || y === 0 || x === GRID - 1 || y === GRID - 1;
};
const drainT = type => type === DESERT ? DESERT_DRAIN : 1;
const drainH = type => type === SNOW ? SNOW_DRAIN : 1;
const stepCost = type => 1 + (type === MUD || type === DESERT || type === SNOW ? 1 : 0);

const TYPE_STEP = [], TYPE_DT = [], TYPE_DH = [];
for (let ty = 0; ty <= BRIDGE; ty++) { TYPE_STEP[ty] = stepCost(ty); TYPE_DT[ty] = drainT(ty); TYPE_DH[ty] = drainH(ty); }
let SIDE_TILES, GRID_NEIGHBORS, GRID_BORDER;
function refreshPathGrid() {
  // The side order is left, right, top, bottom.
  SIDE_TILES = [0, 1, 2, 3].map(side => {
    const list = [];
    for (let i = 0; i < GRID; i++) {
      list.push(side === 0 ? tileId(0, i) : side === 1 ? tileId(GRID - 1, i)
              : side === 2 ? tileId(i, 0) : tileId(i, GRID - 1));
    }
    return list;
  });
  GRID_NEIGHBORS = new Int32Array(CELLS * MOVES.length).fill(-1);
  GRID_BORDER = new Uint8Array(CELLS);
  for (let tile = 0; tile < CELLS; tile++) {
    GRID_BORDER[tile] = onBorder(tile);
    for (let move = 0; move < MOVES.length; move++) {
      const x = tileX(tile) + MOVES[move][0], y = tileY(tile) + MOVES[move][1];
      if (inBounds(x, y)) GRID_NEIGHBORS[tile * MOVES.length + move] = tileId(x, y);
    }
  }
}
refreshPathGrid();

/* goal is any border tile, so this is A* with a zero heuristic. extra is an additive per-tile cost (heat map, squad overlap). */
function dijkstra(src, danger, weight, walls, extra) {
  const dist = new Float64Array(CELLS).fill(INF);
  const tdr = new Int32Array(CELLS), hdr = new Int32Array(CELLS), prev = new Int32Array(CELLS).fill(-1);
  const terrain = state.terrain, heap = new MinHeap(), hasWalls = !!walls && walls.size > 0;
  dist[src] = 0;
  heap.push(0, src);

  while (heap.size) {
    const current = heap.pop(), d = heap.topKey;
    if (d > dist[current]) continue;
    if (current !== src && GRID_BORDER[current]) continue;
    const offset = current * MOVES.length;
    for (let m = 0; m < MOVES.length; m++) {
      const next = GRID_NEIGHBORS[offset + m];
      if (next < 0) continue;
      const type = terrain[next];
      if (type === MOUNTAIN || type === RIVER) continue;
      const wall = hasWalls && walls.has(next);
      const nd = d + TYPE_STEP[type] + (wall ? WALL_COST : 0) + weight * danger[next] * (type === FOREST ? FOREST_DAMAGE : 1) + (extra ? extra[next] : 0);
      if (nd < dist[next]) {
        dist[next] = nd; tdr[next] = tdr[current] + TYPE_DT[type] + (wall ? WALL_STALL : 0);
        hdr[next] = hdr[current] + TYPE_DH[type] + (wall ? WALL_STALL : 0); prev[next] = current;
        heap.push(nd, next);
      }
    }
  }
  return { dist, tdr, hdr, prev };
}

function pathTo(map, target) {
  const path = [];
  for (let tile = target; tile !== -1; tile = map.prev[tile]) path.push(tile);
  return path.reverse();
}

function pathCost(path) {
  let sum = 0;
  for (let i = 1; i < path.length; i++) sum += stepCost(state.terrain[path[i]]);
  return sum;
}

/* a state is "standing on a resource with these meter levels"; a small Dijkstra over states chains any number of refills */
function planChains(mapFor, src, resources, sT, sH) {
  const states = new Map();
  const heap = new MinHeap();
  const startKey = src + ":" + THIRST_MAX + ":" + HUNGER_MAX;
  states.set(startKey, { node: src, t: THIRST_MAX, h: HUNGER_MAX, cost: 0, prev: null });
  heap.push(0, startKey);

  while (heap.size) {
    const key = heap.pop(), d = heap.topKey;
    const st = states.get(key);
    if (d > st.cost) continue;
    const map = mapFor(st.node);
    for (const v of resources) {
      if (v === st.node || map.dist[v] >= INF) continue;
      const type = state.terrain[v];
      let t = st.t - sT * map.tdr[v], h = st.h - sH * map.hdr[v];
      if (t < (type === WATER ? 0 : 1) || h < (type === FOOD ? 0 : 1)) continue;
      if (type === WATER) t = THIRST_MAX;
      if (type === FOOD) h = HUNGER_MAX;
      const nextKey = v + ":" + t + ":" + h, cost = st.cost + map.dist[v];
      const old = states.get(nextKey);
      if (!old || cost < old.cost) {
        states.set(nextKey, { node: v, t, h, cost, prev: key });
        heap.push(cost, nextKey);
      }
    }
  }
  return states;
}

let routeCache = new Map();
let zeroMaps = new Map();
let planCache = new Map();
const waveScoreCache = new Map();
let routeSeq = 0;
let flatMaps = new Map();
function clearRouteCache() {
  routeCache = new Map();
  zeroMaps = new Map();
  planCache = new Map();
  flatMaps = new Map();
  usefulCache.clear();
  waveScoreCache.clear();
}

let heatMemo = { version: -1, weight: -1, source: null, array: null };
function heatExtra() {
  const w = state.ai.heat;
  if (!w || !state.heatVersion) return null;
  if (heatMemo.version !== state.heatVersion || heatMemo.weight !== w || heatMemo.source !== state.heat) {
    heatMemo = { version: state.heatVersion, weight: w, source: state.heat, array: state.heat.map(h => h * w) };
  }
  return heatMemo.array;
}

function feasibleSides(src, sT = 1, sH = 1, skip = -1) {
  const zero = new Array(CELLS).fill(0);
  const resources = [...state.waters, ...state.foods].filter(r => r !== skip);
  const startMap = dijkstra(src, zero, 0);
  const mapFor = node => {
    if (node === src && !resources.includes(src)) return startMap;
    return neutralMap(node, zero);
  };
  const sides = new Set();
  for (const st of planChains(mapFor, src, resources, sT, sH).values()) {
    const map = mapFor(st.node);
    SIDE_TILES.forEach((side, k) => {
      if (!sides.has(k) && side.some(t => map.dist[t] < INF && st.t - sT * map.tdr[t] > 0 && st.h - sH * map.hdr[t] > 0)) sides.add(k);
    });
  }
  return sides;
}
const hasSurvivableRoute = (src, sT = 1, sH = 1, skip = -1) => feasibleSides(src, sT, sH, skip).size > 0;

/* waterholes and caches the meters can ever reach from src (best case, no towers): the others can never be part of a route, so no search is spent on them */
const usefulCache = new Map();

function neutralMap(node, zero) {
  const key = node + ":" + WX.dry;
  if (!zeroMaps.has(key)) zeroMaps.set(key, dijkstra(node, zero, 0));
  return zeroMaps.get(key);
}

function usefulResources(src) {
  const key = src + ":" + WX.key;
  if (usefulCache.has(key)) return usefulCache.get(key);
  const zero = new Array(CELLS).fill(0), all = [...state.waters, ...state.foods];
  const mapFor = node => {
    return neutralMap(node, zero);
  };
  const keep = new Set();
  for (const st of planChains(mapFor, src, all, WX.thirst, WX.hunger).values()) keep.add(st.node);
  const list = all.filter(r => keep.has(r));
  usefulCache.set(key, list);
  return list;
}

/* Candidate routes: for each danger weight and exit side the cheapest FEASIBLE itinerary (spawn, any chain of
   water/food stops, exit). Capped; the best route of every side is kept first. */
function routes(towers, spawn, cap = MAX_ROUTES, weights = [0, state.ai.w1, state.ai.w2, state.ai.w3], extra, extraKey) {
  if (extra === undefined) { extra = heatExtra(); extraKey = "h" + state.heatVersion + ":" + state.ai.heat; }
  const src = tileId(...spawn);
  const key = towers.map(t => (t[0] * GRID + t[1]) + "." + t[2] + (t[3] || 0)).sort().join() + "|" + src + "|" + cap + "|" + weights.join() + "|" + WX.key + "|" + extraKey;
  if (routeCache.has(key)) return routeCache.get(key);

  const danger = dangerMap(towers);
  const walls = new Set(towers.filter(t => TOWER_TYPES[t[2]].wall && !isGateOpen(t)).map(t => tileId(t[0], t[1])));
  const found = [], seen = new Set();
  const add = (path, side) => {
    const id = path.join();
    if (seen.has(id)) return;
    seen.add(id);
    found.push({ id: ++routeSeq, path, side, risk: path.reduce((sum, tile) => sum + danger[tile], 0) });
  };

  const resources = usefulResources(src);
  const alternatives = cap > DEEP_ROUTES;
  const sT = WX.thirst, sH = WX.hunger;
  let fallbackMap = null;

  for (const weight of weights) {
    // with weight 0 and no fences the towers don't matter, so those searches are shared between calls
    const shared = weight === 0 && walls.size === 0;
    const maps = new Map();
    const mapFor = node => {
      if (shared) {
        const id = node + ":" + extraKey + ":" + WX.key;
        if (!flatMaps.has(id)) flatMaps.set(id, dijkstra(node, danger, weight, walls, extra));
        return flatMaps.get(id);
      }
      if (!maps.has(node)) maps.set(node, dijkstra(node, danger, weight, walls, extra));
      return maps.get(node);
    };
    if (!fallbackMap) fallbackMap = mapFor(src);
    const exitCache = new Map();
    // exit tiles of a side, cheapest first, keeping only those that need less thirst or hunger than every cheaper one
    const exitOptions = (node, side) => {
      const id = node * 4 + side;
      if (exitCache.has(id)) return exitCache.get(id);
      const map = mapFor(node), options = [];
      const tiles = SIDE_TILES[side].filter(t => map.dist[t] < INF).sort((a, b) => map.dist[a] - map.dist[b]);
      let minT = INF, minH = INF;
      for (const tile of tiles) {
        if (map.tdr[tile] >= minT && map.hdr[tile] >= minH) continue;
        options.push({ tile, cost: map.dist[tile], t: map.tdr[tile], h: map.hdr[tile] });
        minT = Math.min(minT, map.tdr[tile]); minH = Math.min(minH, map.hdr[tile]);
      }
      exitCache.set(id, options);
      return options;
    };

    // Refill chains depend on the resource list, and each exit side can use the same chains.
    const chainsByOmittedStop = new Map();
    const solve = (side, omittedStop = -1) => {
      let chains = chainsByOmittedStop.get(omittedStop);
      if (!chains) {
        const list = omittedStop === -1 ? resources : resources.filter(r => r !== omittedStop);
        chains = planChains(mapFor, src, list, sT, sH);
        chainsByOmittedStop.set(omittedStop, chains);
      }
      let best = null;
      for (const [k, st] of chains) {
        const exit = exitOptions(st.node, side).find(e => st.t - sT * e.t > 0 && st.h - sH * e.h > 0);
        if (exit && (!best || st.cost + exit.cost < best.total)) best = { key: k, exit, total: st.cost + exit.cost };
      }
      if (!best) return null;
      const stops = [];
      for (let k = best.key; k; k = chains.get(k).prev) stops.unshift(chains.get(k).node);
      return { stops, exit: best.exit };
    };
    const assemble = ({ stops, exit }) => {
      let path = [src];
      for (let i = 1; i < stops.length; i++) path = path.concat(pathTo(mapFor(stops[i - 1]), stops[i]).slice(1));
      return path.concat(pathTo(mapFor(stops[stops.length - 1]), exit.tile).slice(1));
    };

    for (let side = 0; side < 4; side++) {
      const first = solve(side);
      if (!first) continue;
      add(assemble(first), side);
      if (alternatives) {
        for (const stop of first.stops.slice(1, 3)) {
          const alt = solve(side, stop);
          if (alt) add(assemble(alt), side);
        }
      }
    }
  }

  // nothing survivable: the wave takes the shortest way out and runs dry on the road
  if (!found.length) {
    let exit = -1;
    for (const side of SIDE_TILES) for (const t of side) {
      if (fallbackMap.dist[t] < INF && (exit < 0 || fallbackMap.dist[t] < fallbackMap.dist[exit])) exit = t;
    }
    if (exit >= 0) add(pathTo(fallbackMap, exit), -1);
  }

  const byRisk = (a, b) => a.risk - b.risk || a.path.length - b.path.length;
  found.sort(byRisk);
  const pick = [], sides = new Set();
  for (const r of found) if (pick.length < cap && !sides.has(r.side)) { sides.add(r.side); pick.push(r); }
  for (const r of found) if (pick.length < cap && !pick.includes(r)) pick.push(r);
  pick.sort(byRisk);

  routeCache.set(key, pick);
  return pick;
}

/* The first squad takes a chosen route. Each further squad gets a route that avoids the tiles already used
   (after a short shared start) and costs at most SPLIT_COST_LIMIT times the cheapest route. */
function nextSquadRoute(towers, spawn, used, base, search) {
  const counts = new Map();
  for (const r of used) for (let i = SHARED_START; i < r.path.length; i++) counts.set(r.path[i], (counts.get(r.path[i]) || 0) + 1);
  const overlap = r => { let n = 0; for (let i = SHARED_START; i < r.path.length; i++) n += counts.get(r.path[i]) || 0; return n; };
  const usedKeys = new Set(used.map(r => r.path.join()));
  const limit = SPLIT_COST_LIMIT * Math.min(...base.map(r => pathCost(r.path)));

  const usable = r => !usedKeys.has(r.path.join()) && pathCost(r.path) <= limit && r.side >= 0;
  let pool = base;
  if (search) {
    // a strong penalty bends legs so far that the meters no longer last, so back off until a feasible split exists
    const heat = heatExtra();
    for (const scale of [1, 0.5, 0.25, 0.12]) {
      const extra = heat ? heat.slice() : new Array(CELLS).fill(0);
      for (const [tile, c] of counts) extra[tile] += state.ai.overlap * c * scale;
      const key = "o" + state.heatVersion + ":" + scale + ":" + used.map(r => r.id).join("-");
      const fresh = routes(towers, spawn, 4, [state.ai.w2], extra, key);
      if (fresh.some(r => usable(r) && overlap(r) < overlap(used[0]) * 0.5)) { pool = fresh.concat(base); break; }
      pool = fresh.concat(base);
    }
  }
  let best = null, bestScore = INF;
  for (const r of pool) {
    if (!usable(r) && !(used[0].side < 0 && !usedKeys.has(r.path.join()) && pathCost(r.path) <= limit)) continue;
    const score = overlap(r) + r.risk * 0.01;
    if (score < bestScore) { bestScore = score; best = r; }
  }
  return best || used[0];
}

function derivePlan(towers, spawn, first, base, squads, search) {
  const key = first.id + ":" + squads + ":" + search;
  if (planCache.has(key)) return planCache.get(key);
  const list = [first];
  while (list.length < squads) list.push(nextSquadRoute(towers, spawn, list, base, search));
  const plan = { routes: list };
  planCache.set(key, plan);
  return plan;
}

/* ============================================================
   WAVE MODEL: tick-based simulation the AI plans with
   ============================================================ */

const isWallTower = t => !!TOWER_TYPES[t[2]].wall;
const isTrapTower = t => !!TOWER_TYPES[t[2]].trap;
const ownedCount = (towers, type) => towers.filter(t => t[2] === type).length;
const towerHp = t => t[4] === undefined ? TOWER_TYPES[t[2]].hp : t[4];

function squadCount(wave) {
  const n = wave >= 5 ? 3 : wave >= state.ai.splitFrom ? 2 : 1;
  return Math.min(n, DIFFICULTY[state.depth].maxSquads);
}

const waveSize = wave => Math.min(WAVE_SIZE_CAP, WAVE_SIZE_BASE + Math.max(0, Math.floor((wave - 4) / 2)));
const LATE_CYCLE = ["runner", "hunter", "rover", "porter", "medic", "tunneler", "hunter", "saboteur"];

function composition(wave, d) {
  const n = waveSize(wave), t = new Array(n).fill("hunter");
  if (wave >= 1) { t[1] = "runner"; t[4] = "runner"; }
  if (wave >= 4) t[7] = "runner";
  if (wave >= 3) t[6] = "porter";
  if (wave >= 7) t[3] = "porter";
  if (wave >= UNLOCK.rover) t[2] = "rover";
  if (d.sabotage && wave >= 2) t[5] = "saboteur";
  if (d.sabotage && wave >= 6) t[8] = "saboteur";
  for (let i = 10; i < n; i++) {
    const type = LATE_CYCLE[(i - 10 + wave) % LATE_CYCLE.length];
    const open = type === "saboteur" ? d.sabotage && wave >= 2 : wave >= (UNLOCK[type] || 0);
    t[i] = open ? type : "hunter";
  }
  // counter picks (Hard): swap filler poachers for the types that beat the defence the AI saw when it locked this wave
  for (const [trait, count] of (state.counter && state.counter[wave]) || []) {
    let left = count;
    for (let i = n - 2; i >= 1 && left > 0; i--) if (t[i] === "hunter") { t[i] = trait; left--; }
  }
  if (wave % BOSS_EVERY === BOSS_EVERY - 1) t[n - 1] = wave >= 9 && wave % (BOSS_EVERY * 2) === BOSS_EVERY * 2 - 1 ? "warlord" : "boss";
  return t;
}

/* Hard only: what to change in this wave after looking at your defence. Returns [[trait, count], ...] for composition().
   Many fences get Diggers, damaged or flimsy patrols get Saboteurs, a slow-firing defence gets fast Scouts and Rovers. */
function counterPicks(towers, wave) {
  if (state.depth < 3 || wave < 2 || !towers.length) return [];
  const d = DIFFICULTY[state.depth], solid = towers.filter(t => !isWallTower(t) && !isTrapTower(t)), walls = towers.filter(isWallTower).length;
  const picks = [];
  if (walls >= 3 && walls / towers.length >= 0.3 && wave >= UNLOCK.tunneler) picks.push(["tunneler", walls / towers.length >= 0.5 ? 3 : 2]);
  if (solid.length >= 2 && d.sabotage) {
    const hpFrac = solid.reduce((s, t) => s + towerHp(t) / TOWER_TYPES[t[2]].hp, 0) / solid.length;
    const flimsy = solid.filter(t => TOWER_TYPES[t[2]].hp <= 60).length / solid.length;
    if (hpFrac < 0.8 || (solid.length >= 4 && flimsy >= 0.7 && !solid.some(t => TOWER_TYPES[t[2]].support))) picks.push(["saboteur", hpFrac < 0.5 ? 3 : 2]);
  }
  if (solid.length >= 2 && wave >= UNLOCK.runner) {
    const slow = solid.filter(t => t[2] === "cannon" || t[2] === "sniper").length / solid.length;
    if (slow >= 0.4) picks.push([wave >= UNLOCK.rover && wave % 2 ? "rover" : "runner", 2]);
  }
  return picks;
}

const unitCache = new Map();
function waveUnits(wave) {
  const squads = squadCount(wave), key = state.depth + ":" + wave + ":" + squads + ":" + JSON.stringify((state.counter && state.counter[wave]) || 0);
  if (unitCache.has(key)) return unitCache.get(key);
  const d = DIFFICULTY[state.depth];
  const units = composition(wave, d).map((trait, i) => {
    const tr = TRAITS[trait];
    const base = trait === "boss" ? BOSS_HEALTH : trait === "warlord" ? BOSS_HEALTH * 1.3 : 3 * (Math.min(i, 9) + 1) * tr.health;
    return { i, trait, tr, health: Math.round(base * (1 + d.growth * wave) * LATE_GROWTH ** Math.max(0, wave - 9)), sq: i % squads,
             start: Math.ceil(ENEMY_GAP * Math.floor(i / squads)), armor: tr.armor * d.armor };
  });
  unitCache.set(key, units);
  return units;
}

function waveSummary(wave) {
  const count = {};
  for (const u of waveUnits(wave)) count[u.tr.name] = (count[u.tr.name] || 0) + 1;
  return Object.entries(count).map(([name, n]) => n + " " + name + (n > 1 ? "s" : "")).join(", ");
}

/* damage per tile of the area towers that are up; mud doubles it, armor reduces it. Forest only hides a poacher from ranged
   shots (expected damage x FOREST_DAMAGE), and not inside a floodlight's light. */
function damageTable(path, towers, up, armor) {
  const area = towers.filter((t, i) => up[i] && !TOWER_TYPES[t[2]].single && !TOWER_TYPES[t[2]].wall);
  const lights = towers.filter((t, i) => up[i] && TOWER_TYPES[t[2]].light);
  const marks = towers.filter((t, i) => up[i] && TOWER_TYPES[t[2]].mark);
  const power = area.map(t => powerMult(t, towers));   // radio masts are counted once per tower here, not once per path tile
  return path.map(tile => {
    const x = tileX(tile), y = tileY(tile), type = state.terrain[tile];
    const hidden = type === FOREST && !lights.some(l => inTowerRange(x, y, l, lights));
    let sum = 0;
    for (let k = 0; k < area.length; k++) {
      const tower = area[k];
      if (!inTowerRange(x, y, tower, lights)) continue;
      const def = TOWER_TYPES[tower[2]];
      sum += (type === MUD ? MUD_DAMAGE : 1) * (hidden && def.ranged ? FOREST_DAMAGE : 1) * (1 - armor) * def.dmg * (def.planFactor || 1) * power[k];
    }
    // a marker gun covering the tile makes every patrol there hurt more, so clustered towers look more dangerous
    if (sum > 0 && marks.length && marks.some(m => inTowerRange(x, y, m, lights))) sum *= 1 + MARK.bonus * MARK.plan;
    return sum;
  });
}

const killPriority = type => ({ sniper: state.ai.pSniper, cannon: state.ai.pCannon, post: state.ai.pPost, radio: 2 }[type] || 1);

/* The whole wave, tick by tick. Every enemy keeps its own meters and moves by its own speed:
   - entering a tile costs tileDrain x that tile's drain, a tick spent blocked costs idleDrain x it; water/food refill; a meter at 0 ends the enemy
   - area towers hit an enemy for each tile it enters, and again for each tick it stands still
   - snipers fire every SNIPER_PERIOD ticks at the tankiest enemy in range
   - walls stop whoever reaches them; each stopped enemy hits the wall for WALL_HIT of its remaining health per tick
   - saboteurs stop within SAB_REACH of their target tower and wear it down
   returns { dead[i] (path index), cause[i] ("tower" | "thirst" | "hunger"), exit[i] (tick), hp (tower hit points after),
             units } */
function simulateWave(plan, towers, wave) {
  const units = waveUnits(wave), N = units.length;
  const paths = plan.routes.map(r => r.path);
  const upath = units.map(u => paths[Math.min(u.sq, paths.length - 1)]);
  const usq = units.map(u => Math.min(u.sq, paths.length - 1));
  const ustart = units.map((u, i) => u.start + ((plan.delays && plan.delays[usq[i]]) || 0));   // plan.delays: squad timing variants
  const hpT = towers.map(towerHp);
  const shT = towers.map(t => t[11] || 0);   // sandbag shields soak saboteur damage first

  let off = -1;
  if (WEATHER[WX.type].disable) {
    let best = 0;
    towers.forEach((t, i) => { const def = TOWER_TYPES[t[2]]; if (!def.wall && !def.trap && def.dmg > best) { best = def.dmg; off = i; } });
  }
  const up = () => towers.map((t, i) => i !== off && hpT[i] > 0);

  const onPaths = new Set();
  for (const p of paths) for (let k = 1; k < p.length; k++) onPaths.add(p[k]);
  const wallAt = new Map();
  towers.forEach((t, i) => { const tile = tileId(t[0], t[1]); if (isWallTower(t) && !isGateOpen(t) && onPaths.has(tile)) wallAt.set(tile, i); });
  const solid = tile => { const i = wallAt.get(tile); return i !== undefined && hpT[i] > 0; };

  const snipers = [];
  towers.forEach((t, i) => { if (TOWER_TYPES[t[2]].single && i !== off) snipers.push(i); });

  const target = new Array(N).fill(-1), stop = new Array(N).fill(-1);
  units.forEach((u, i) => {
    if (!u.tr.sabotage) return;
    let bestPrio = -1;
    towers.forEach((t, ti) => {
      if (isWallTower(t) || isTrapTower(t) || hpT[ti] <= 0) return;
      const prio = killPriority(t[2]), path = upath[i];
      for (let k = 0; k < path.length; k++) {
        if (towerDistSq(t, tileX(path[k]), tileY(path[k])) > SAB_REACH * SAB_REACH) continue;
        if (prio > bestPrio || (prio === bestPrio && k < stop[i])) { bestPrio = prio; target[i] = ti; stop[i] = k; }
        break;
      }
    });
  });
  const sabotage = target.some(t => t >= 0);

  let tables = new Map();
  const tableOf = i => {
    const key = usq[i] * 1000 + Math.round(units[i].armor * 100);
    let t = tables.get(key);
    if (!t) { t = damageTable(upath[i], towers, up(), units[i].armor); tables.set(key, t); }
    return t;
  };

  const dead = new Array(N).fill(-1), exit = new Array(N).fill(-1), cause = new Array(N).fill("");
  const pos = new Array(N).fill(-1), acc = new Array(N).fill(0), taken = new Array(N).fill(0);
  const thirst = new Array(N).fill(THIRST_MAX), hunger = new Array(N).fill(HUNGER_MAX);
  const wallHit = new Array(N).fill(-1);
  const done = i => dead[i] >= 0 || exit[i] >= 0;

  const hurt = (i, amount) => {
    taken[i] += amount;
    if (units[i].health - taken[i] <= 0) { dead[i] = pos[i]; cause[i] = "tower"; return true; }
    return false;
  };
  const charges = new Map();   // small springs and berry patches feed only so many poachers a day
  for (const id of state.waters) if (state.minor[id]) charges.set(id, state.minor[id]);
  for (const id of state.foods) if (state.minor[id]) charges.set(id, state.minor[id]);
  const refill = (tile, entering) => {
    if (!charges.has(tile)) return true;
    const left = charges.get(tile);
    if (!entering || left <= 0) return false;
    charges.set(tile, left - 1);
    return true;
  };
  const drain = (i, type, rate, tile, entering) => {
    thirst[i] -= drainT(type) * rate * WX.thirst;
    hunger[i] -= drainH(type) * rate * WX.hunger;
    if (type === WATER && refill(tile, entering)) thirst[i] = THIRST_MAX;
    if (type === FOOD && refill(tile, entering)) hunger[i] = HUNGER_MAX;
    if (thirst[i] <= 0 || hunger[i] <= 0) {
      dead[i] = pos[i]; cause[i] = thirst[i] <= 0 ? "thirst" : "hunger";
      return true;
    }
    return false;
  };
  const sabotaging = i => target[i] >= 0 && hpT[target[i]] > 0 && pos[i] >= stop[i];

  const unitTick = (i, t) => {
    const u = units[i];
    if (t < ustart[i]) return;
    const path = upath[i], last = path.length - 1, tr = u.tr, tab = tableOf(i);
    if (pos[i] < 0) { pos[i] = 0; hurt(i, tab[0]); return; }

    let entered = false, blocked = false;
    if (sabotaging(i)) {
      if (shT[target[i]] > 0) shT[target[i]] -= SAB_DMG; else hpT[target[i]] -= SAB_DMG;
      if (hpT[target[i]] <= 0) tables = new Map();
      blocked = true;
    } else {
      acc[i] += tr.speed * WX.speed;
      let steps = Math.floor(acc[i] / SPEED_UNIT);
      acc[i] -= steps * SPEED_UNIT;
      for (; steps > 0; steps--) {
        if (sabotaging(i) || (!tr.ignoreWalls && solid(path[pos[i] + 1]))) { blocked = true; break; }
        pos[i]++; entered = true;
        if (drain(i, state.terrain[path[pos[i]]], tr.tileDrain, path[pos[i]], true)) return;
        if (hurt(i, tab[pos[i]])) return;
        if (pos[i] === last) { exit[i] = t; return; }
      }
    }
    if (!entered) {
      if (blocked && drain(i, state.terrain[path[pos[i]]], tr.idleDrain, path[pos[i]], false)) return;
      hurt(i, tab[pos[i]]);
    }
  };

  const interacts = snipers.length > 0 || wallAt.size > 0 || sabotage;

  if (!interacts) {
    for (let i = 0; i < N; i++) for (let t = ustart[i]; !done(i) && t < 3000; t++) unitTick(i, t);
    return { dead, cause, exit, units, hp: hpT, off };
  }

  for (let t = 0; t < 3000; t++) {
    let running = false;
    for (let i = 0; i < N; i++) {
      if (done(i)) continue;
      running = true;
      wallHit[i] = -1;
      unitTick(i, t);
      if (!done(i) && pos[i] >= 0 && pos[i] < upath[i].length - 1 && !units[i].tr.ignoreWalls && solid(upath[i][pos[i] + 1])) wallHit[i] = upath[i][pos[i] + 1];
    }
    if (t % SNIPER_PERIOD === 0) {
      for (const si of snipers) {
        if (hpT[si] <= 0) continue;
        let pick = -1, most = 0;
        for (let i = 0; i < N; i++) {
          if (done(i) || pos[i] < 0) continue;
          if (!inTowerRange(tileX(upath[i][pos[i]]), tileY(upath[i][pos[i]]), towers[si], towers)) continue;
          if (units[i].health > most) { most = units[i].health; pick = i; }
        }
        if (pick >= 0) hurt(pick, TOWER_TYPES[towers[si][2]].dmg * powerMult(towers[si], towers) * (1 - units[pick].armor));
      }
    }
    for (let i = 0; i < N; i++) {
      if (wallHit[i] < 0 || done(i)) continue;
      const wi = wallAt.get(wallHit[i]);
      hpT[wi] -= Math.max(1, WALL_HIT * (units[i].health - taken[i]));
    }
    if (!running) break;
  }
  return { dead, cause, exit, units, hp: hpT, off };
}

/* expected lives lost: the leak cost of every enemy that gets out */
function leakValue(sim) {
  let sum = 0;
  for (let i = 0; i < sim.dead.length; i++) if (sim.dead[i] < 0) sum += sim.units[i].tr.leak;
  return sum;
}
const MAX_WAVE_SCORES = 10000;
function survivors(plan, towers, wave) {
  // Route IDs identify paths within this search. Keep tower order for simulation tie-breaking.
  const timing = plan.routes.map((route, i) => [route.id, plan.delays?.[i] || 0]);
  const key = JSON.stringify([wave, WX.key, timing, towers]);
  const cached = waveScoreCache.get(key);
  if (cached !== undefined) return cached;
  const score = leakValue(simulateWave(plan, towers, wave));
  if (waveScoreCache.size < MAX_WAVE_SCORES) waveScoreCache.set(key, score);
  return score;
}

/* ============================================================
   MINIMAX: alpha-beta over squad plans, opponent model
   ============================================================ */

let useAlphaBeta = true;
let nodeCount = 0;
/* time limit for one search: past it the search throws PLAN_TIMEOUT and the caller keeps its last finished depth */
let deadline = Infinity;
const PLAN_TIMEOUT = { timeout: true };
const overBudget = () => { if (performance.now() > deadline) throw PLAN_TIMEOUT; };

const makeTower = (x, y, type, dir, paid = 0) => [x, y, type, dir, TOWER_TYPES[type].hp, paid];

function towerPrice(type, towers = state.towers) {
  const def = TOWER_TYPES[type];
  return def.wall || def.trap ? def.cost : Math.round(def.cost * (1 + PRICE_STEP * ownedCount(towers, type)) * (1 - researchBonus("supply")));
}

/* what the AI expects the player to do, learned from what the player actually bought after each route lock */
function freshModel() { return { waves: 0, total: 0, bought: 0, counts: Object.fromEntries(Object.keys(TOWER_TYPES).map(type => [type, 0])), habit: new Array(CELLS).fill(0) }; }

/* bought: the types you bought after the last lock; at: where ([x, y] each). Where you build fades from memory a little each day. */
function observePlayer(bought, at = []) {
  const m = state.model;
  m.waves++;
  m.bought += bought.length;
  for (const type of bought) { m.counts[type]++; m.total++; }
  if (!m.habit) m.habit = new Array(CELLS).fill(0);
  for (let k = 0; k < CELLS; k++) m.habit[k] *= HABIT_DECAY;
  for (const [x, y] of at) {
    for (let dy = -HABIT_RADIUS; dy <= HABIT_RADIUS; dy++) {
      for (let dx = -HABIT_RADIUS; dx <= HABIT_RADIUS; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= HABIT_RADIUS && inBounds(x + dx, y + dy)) m.habit[tileId(x + dx, y + dy)] += 1 - d / (HABIT_RADIUS + 1);
      }
    }
  }
}

function modelReplies() {
  const m = state.model, all = Object.keys(TOWER_TYPES);
  if (!m || m.waves < 2 || !m.total) return { types: all.filter(t => !TOWER_TYPES[t].wall && !TOWER_TYPES[t].trap), count: 1 };
  const ranked = all.filter(t => m.counts[t] > 0).sort((a, b) => m.counts[b] - m.counts[a]);
  const types = ranked.filter((t, i) => i < 2 || m.counts[t] / m.total >= 0.12);
  return { types, count: Math.max(1, Math.min(3, Math.round(m.bought / m.waves))) };
}

/* best spots for each tower type against a set of paths (a tile used by two squads counts twice) */
function rankSpots(towers, paths, wave, limit, types = Object.keys(TOWER_TYPES)) {
  const onPath = new Set(), weight = new Map();
  for (const p of paths) for (const tile of p) { onPath.add(tile); weight.set(tile, (weight.get(tile) || 0) + 1); }
  const taken = new Set(towers.map(t => tileId(t[0], t[1])));
  const out = {};
  const habit = state.model && state.model.waves >= 2 ? state.model.habit : null, hw = state.ai.area || 0;
  let hmax = 0;
  if (habit && hw) for (const v of habit) if (v > hmax) hmax = v;
  const bias = hmax > 0 ? spot => 1 + hw * habit[spot] / hmax : () => 1;

  for (const type of types) {
    const def = TOWER_TYPES[type];
    out[type] = [];
    if (def.support || def.trap || def.bridge) continue;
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
    if (def.wet) {   // a patrol dock goes on the riverbank; the poachers expect it to cover the shore next to the river it can sail
      const found = [];
      for (let id = 0; id < CELLS; id++) {
        const x = tileX(id), y = tileY(id);
        if (taken.has(id) || onPath.has(id) || !nextToRiver(x, y) || !canBuild(x, y, wave, false, type)) continue;
        let c = 0;
        for (const [dx, dy] of FT[type][WET_BASE + id].list) c += weight.get(tileId(x + dx, y + dy)) || 0;
        if (c > 0) found.push([id, c, c * bias(id)]);
      }
      found.sort((a, b) => b[2] - a[2]);
      for (const [id, count] of found.slice(0, limit)) out[type].push({ tower: makeTower(tileX(id), tileY(id), type, WET_BASE + id), count });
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
    // spots near where you built before count for more: the AI expects you to defend the same places again
    const ranked = [...coverage].map(([key, c]) => [key, c, c * bias(Math.floor(key / 4))]).sort((a, b) => b[2] - a[2]);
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
  const spots = rankSpots(towers, paths, wave, perType + 2, types);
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
  const plans = base.slice(0, (top ? SQUAD_BEAM_TOP + (state.ai.beam || 0) : SQUAD_BEAM_DEEP)).map(r => derivePlan(towers, spawn, r, base, squads, top));
  if (!top) return plans;
  // timing variants of the two best plans: stagger the squads, or hold the main squad back behind a decoy that goes another way
  const out = [];
  plans.forEach((p, i) => {
    out.push(p);
    if (i >= 2) return;
    out.push({ routes: p.routes, delays: p.routes.map((r, k) => k * STAGGER_STEP), bonus: state.ai.stagger || 0, kind: "stagger" });
    if (p.routes.slice(1).some(r => r.side !== p.routes[0].side)) {
      out.push({ routes: p.routes, delays: p.routes.map((r, k) => k === 0 ? FEINT_DELAY : 0), bonus: state.ai.feint || 0, kind: "feint" });
    }
  });
  return out;
}

/* enemy = MAX (picks a plan: one route per squad), player = MIN (buys towers). The next wave's spawn and weather are known. */
function enemyNode(towers, depth, alpha, beta, wave, top = false, gold = state.gold) {
  nodeCount++;
  overBudget();
  return withWeather(wave, () => {
    const options = planOptions(towers, wave, top);
    if (!options.length) return { value: 0, plan: null };
    let best = -INF, bestPlan = options[0];
    for (const plan of options) {
      overBudget();
      const bonus = plan.bonus || 0;   // timing variants get a small bonus; the bounds shift with it so pruning stays correct
      const value = bonus + playerNode(towers, plan, depth, alpha - bonus, beta - bonus, wave, top, gold);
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
  overBudget();
  let best = INF;
  const paths = plan.routes.map(r => r.path);
  const options = replyOptions(towers, paths, wave, gold, top && depth < 3 ? PER_TYPE_TOP : PER_TYPE_DEEP);
  const before = survivors(plan, towers, wave);
  const g = state.ai.guess;

  for (const option of options) {
    overBudget();
    const next = option.add.length ? towers.concat(option.add) : towers;
    const after = next === towers ? before : survivors(plan, next, wave);
    const gain = (1 - g) * after + g * before;
    let value = gain;
    if (depth > 1) {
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

/* limitMs > 0 makes it throw PLAN_TIMEOUT when the search runs longer; keepCache reuses the routes found by a shallower search */
function decide(towers, depth, alphaBeta, wave, gold = state.gold, limitMs = 0, keepCache = false) {
  useAlphaBeta = alphaBeta;
  nodeCount = 0;
  if (!keepCache) clearRouteCache();
  const t0 = performance.now();
  deadline = limitMs > 0 ? t0 + limitMs : Infinity;
  try {
    const result = enemyNode(towers, depth, -INF, INF, wave, true, gold);
    return { plan: result.plan, value: result.value, nodes: nodeCount, ms: performance.now() - t0 };
  } finally {
    deadline = Infinity;
  }
}

/* iterative deepening inside a time budget: search depth 1, 2, ... up to `depth` and keep the deepest search that finished.
   Depth 1 is cheap and never cut off, so there is always a plan. A search that finishes gives the same plan as a direct one. */
function decideWithin(towers, depth, alphaBeta, wave, gold, budgetMs, onProgress) {
  const t0 = performance.now();
  let best = null;
  for (let d = 1; d <= depth; d++) {
    const left = budgetMs - (performance.now() - t0);
    if (best && left <= 0) break;
    try {
      best = { ...decide(towers, d, alphaBeta, wave, gold, best ? left : 0, d > 1), reached: d };
      if (onProgress) onProgress({ ...best, ms: performance.now() - t0 });
    } catch (e) {
      if (e !== PLAN_TIMEOUT) throw e;
      break;
    }
  }
  best.ms = performance.now() - t0;
  return best;
}

/* one whole planning job (used by the worker and by the main-thread fallback): the plan, the candidate routes the practice
   view draws, and optionally the node count of the same search with alpha-beta flipped, for comparison */
function runPlan(towers, depth, alphaBeta, wave, gold, budgetMs, compare, onProgress) {
  const res = decideWithin(towers, depth, alphaBeta, wave, gold, budgetMs, onProgress);
  let other = null;
  const left = budgetMs - res.ms;
  if (compare && res.reached === depth && left > 1000) {
    try { other = decide(towers, depth, !alphaBeta, wave, gold, Math.min(left, 8000)).nodes; }
    catch (e) { if (e !== PLAN_TIMEOUT) throw e; }
  }
  const candidates = withWeather(wave, () => routes(towers, spawnTile(wave)).map(r => r.path));
  return { plan: res.plan, candidates, nodes: res.nodes, ms: res.ms, reached: res.reached, other };
}
