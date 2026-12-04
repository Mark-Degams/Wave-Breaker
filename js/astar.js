"use strict";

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
/* side 0 = left, 1 = right, 2 = top, 3 = bottom */
const SIDE_TILES = [0, 1, 2, 3].map(side => {
  const list = [];
  for (let i = 0; i < GRID; i++) {
    list.push(side === 0 ? tileId(0, i) : side === 1 ? tileId(GRID - 1, i)
            : side === 2 ? tileId(i, 0) : tileId(i, GRID - 1));
  }
  return list;
});

const drainT = type => type === DESERT ? DESERT_DRAIN : 1;
const drainH = type => type === SNOW ? SNOW_DRAIN : 1;
const stepCost = type => 1 + (type === MUD || type === DESERT || type === SNOW ? 1 : 0);

/* goal is any border tile, so this is A* with a zero heuristic. extra is an additive per-tile cost (heat map, squad overlap). */
function dijkstra(src, danger, weight, walls, extra) {
  const dist = new Array(CELLS).fill(INF);
  const tdr = new Array(CELLS).fill(0);
  const hdr = new Array(CELLS).fill(0);
  const prev = new Array(CELLS).fill(-1);
  const heap = new MinHeap();
  dist[src] = 0;
  heap.push(0, src);

  while (heap.size) {
    const current = heap.pop(), d = heap.topKey;
    if (d > dist[current]) continue;
    if (current !== src && onBorder(current)) continue;
    const cx = tileX(current), cy = tileY(current);
    for (const [dx, dy] of MOVES) {
      const x = cx + dx, y = cy + dy;
      if (!inBounds(x, y)) continue;
      const next = tileId(x, y), type = state.terrain[next];
      if (isSolid(type)) continue;
      const wall = walls && walls.has(next);
      const nd = d + stepCost(type) + (wall ? WALL_COST : 0) + weight * danger[next] * (type === FOREST ? FOREST_DAMAGE : 1) + (extra ? extra[next] : 0);
      if (nd < dist[next]) {
        dist[next] = nd; tdr[next] = tdr[current] + drainT(type) + (wall ? WALL_STALL : 0);
        hdr[next] = hdr[current] + drainH(type) + (wall ? WALL_STALL : 0); prev[next] = current;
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
function planChains(maps, src, resources, sT, sH) {
  const states = new Map();
  const heap = new MinHeap();
  const startKey = src + ":" + THIRST_MAX + ":" + HUNGER_MAX;
  states.set(startKey, { node: src, t: THIRST_MAX, h: HUNGER_MAX, cost: 0, prev: null });
  heap.push(0, startKey);

  while (heap.size) {
    const key = heap.pop(), d = heap.topKey;
    const st = states.get(key);
    if (d > st.cost) continue;
    const map = maps.get(st.node);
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
let routeSeq = 0;
function clearRouteCache() { routeCache = new Map(); zeroMaps = new Map(); planCache = new Map(); }

let heatMemo = { version: -1, weight: -1, array: null };
function heatExtra() {
  const w = state.ai.heat;
  if (!w || !state.heatVersion) return null;
  if (heatMemo.version !== state.heatVersion || heatMemo.weight !== w) {
    heatMemo = { version: state.heatVersion, weight: w, array: state.heat.map(h => h * w) };
  }
  return heatMemo.array;
}

function feasibleSides(src, sT = 1, sH = 1, skip = -1) {
  const zero = new Array(CELLS).fill(0);
  const resources = [...state.waters, ...state.foods].filter(r => r !== skip);
  const maps = new Map([[src, dijkstra(src, zero, 0)]]);
  for (const r of resources) {
    if (!zeroMaps.has(r)) zeroMaps.set(r, dijkstra(r, zero, 0));
    maps.set(r, zeroMaps.get(r));
  }
  const sides = new Set();
  for (const st of planChains(maps, src, resources, sT, sH).values()) {
    const map = maps.get(st.node);
    SIDE_TILES.forEach((side, k) => {
      if (!sides.has(k) && side.some(t => map.dist[t] < INF && st.t - sT * map.tdr[t] > 0 && st.h - sH * map.hdr[t] > 0)) sides.add(k);
    });
  }
  return sides;
}
const hasSurvivableRoute = (src, sT = 1, sH = 1, skip = -1) => feasibleSides(src, sT, sH, skip).size > 0;

/* Candidate routes: for each danger weight and exit side the cheapest FEASIBLE itinerary (spawn, any chain of
   water/food stops, exit). Capped; the best route of every side is kept first. */
function routes(towers, spawn, cap = MAX_ROUTES, weights = [0, state.ai.w1, state.ai.w2, state.ai.w3], extra, extraKey) {
  if (extra === undefined) { extra = heatExtra(); extraKey = "h" + state.heatVersion + ":" + state.ai.heat; }
  const src = tileId(...spawn);
  const key = towers.map(t => (t[0] * GRID + t[1]) + "." + t[2] + (t[3] || 0)).sort().join() + "|" + src + "|" + cap + "|" + weights.join() + "|" + WX.key + "|" + extraKey;
  if (routeCache.has(key)) return routeCache.get(key);

  const danger = dangerMap(towers);
  const walls = new Set(towers.filter(t => TOWER_TYPES[t[2]].wall).map(t => tileId(t[0], t[1])));
  const found = [], seen = new Set();
  const add = (path, side) => {
    const id = path.join();
    if (seen.has(id)) return;
    seen.add(id);
    found.push({ id: ++routeSeq, path, side, risk: path.reduce((sum, tile) => sum + danger[tile], 0) });
  };

  const resources = [...state.waters, ...state.foods];
  const nodes = [src, ...resources];
  const alternatives = cap > DEEP_ROUTES;
  const sT = WX.thirst, sH = WX.hunger;
  let fallbackMap = null;

  for (const weight of weights) {
    const maps = new Map(nodes.map(n => [n, dijkstra(n, danger, weight, walls, extra)]));
    if (!fallbackMap) fallbackMap = maps.get(src);
    const exitCache = new Map();
    // exit tiles of a side, cheapest first, keeping only those that need less thirst or hunger than every cheaper one
    const exitOptions = (node, side) => {
      const id = node * 4 + side;
      if (exitCache.has(id)) return exitCache.get(id);
      const map = maps.get(node), options = [];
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

    const solve = (list, side) => {
      const chains = planChains(maps, src, list, sT, sH);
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
      for (let i = 1; i < stops.length; i++) path = path.concat(pathTo(maps.get(stops[i - 1]), stops[i]).slice(1));
      return path.concat(pathTo(maps.get(stops[stops.length - 1]), exit.tile).slice(1));
    };

    for (let side = 0; side < 4; side++) {
      const first = solve(resources, side);
      if (!first) continue;
      add(assemble(first), side);
      if (alternatives) {
        for (const stop of first.stops.slice(1, 3)) {
          const alt = solve(resources.filter(r => r !== stop), side);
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