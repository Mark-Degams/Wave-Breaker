"use strict";

/* ===== Route search =====
   Tile cost = 1 + (1 if mud) + weight x danger. Mountains are walls.
   The goal is ANY border tile, so there is no single target to aim at:
   the search is A* with a zero heuristic (Dijkstra) on a binary heap, and one run
   gives the cost to every tile, which is reused to plan legs.
   Meters: every tile walked costs 1 thirst and 1 hunger (desert: 2 thirst, snow: 2 hunger). Stepping on a water tile
   refills thirst, on a food tile refills hunger. A meter at 0 = the wave dies.  */

/* ----- binary min-heap ----- */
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
  pop() {                                   // returns the value; its key is in topKey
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

/* ----- the border is the goal ----- */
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

/* what one tile of each terrain costs */
const drainT = type => type === DESERT ? DESERT_DRAIN : 1;                      // thirst
const drainH = type => type === SNOW ? SNOW_DRAIN : 1;                          // hunger
const stepCost = type => 1 + (type === MUD || type === DESERT || type === SNOW ? 1 : 0);

/* cost, thirst use, hunger use and parent of every tile reachable from src */
function dijkstra(src, danger, weight, walls) {
  const dist = new Array(CELLS).fill(INF);
  const tdr = new Array(CELLS).fill(0);      // thirst used on the way
  const hdr = new Array(CELLS).fill(0);      // hunger used on the way
  const prev = new Array(CELLS).fill(-1);
  const heap = new MinHeap();
  dist[src] = 0;
  heap.push(0, src);

  while (heap.size) {
    const current = heap.pop(), d = heap.topKey;
    if (d > dist[current]) continue;                       // stale heap entry
    if (current !== src && onBorder(current)) continue;    // reaching the border ends the run
    const cx = tileX(current), cy = tileY(current);
    for (const [dx, dy] of MOVES) {
      const x = cx + dx, y = cy + dy;
      if (!inBounds(x, y)) continue;
      const next = tileId(x, y), type = state.terrain[next];
      if (isSolid(type)) continue;
      const wall = walls && walls.has(next);                // a wall costs extra and holds the wave up
      const nd = d + stepCost(type) + (wall ? WALL_COST : 0) + weight * danger[next] * (type === FOREST ? FOREST_DAMAGE : 1);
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

/* walk a path with both meters: returns the meter values per tile and where the wave dies (-1 = never) */
function simulateMeters(path, walls) {
  let thirst = THIRST_MAX, hunger = HUNGER_MAX, death = -1, cause = "";
  const th = [thirst], hu = [hunger];
  for (let i = 1; i < path.length; i++) {
    const type = state.terrain[path[i]];
    const stall = walls && walls.has(path[i]) ? WALL_STALL : 0;     // time spent breaking a wall
    thirst -= drainT(type) + stall; hunger -= drainH(type) + stall;
    if (type === WATER) thirst = THIRST_MAX;
    if (type === FOOD) hunger = HUNGER_MAX;
    if (death < 0 && (thirst <= 0 || hunger <= 0)) { death = i; cause = thirst <= 0 ? "thirst" : "hunger"; }
    th.push(Math.max(0, thirst)); hu.push(Math.max(0, hunger));
  }
  return { death, cause, th, hu };
}

/* ===== Multi-stop planning =====
   A state is "standing on a resource with these meter levels". From a state the enemy can walk to
   any other resource if both meters survive the trip; water refills thirst, food refills hunger.
   A small Dijkstra over these states finds the cheapest way to reach each state, so a route can
   chain any number of refills (water -> food -> water -> ...).                                   */
function planChains(maps, src, resources) {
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
      let t = st.t - map.tdr[v], h = st.h - map.hdr[v];
      // arriving with exactly 0 is fine on the tile that refills that meter; anything lower is death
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

/* ===== The enemy's possible moves =====
   For each danger weight and each exit side, the cheapest FEASIBLE itinerary:
   spawn -> any chain of water / food stops -> exit, each leg a normal search.
   Candidates are capped; the best route of every side is kept first.            */
let routeCache = new Map();
let zeroMaps = new Map();                        // tower-free search maps of the resource spots (same for every spawn)
function clearRouteCache() { routeCache = new Map(); zeroMaps = new Map(); }

/* cheap map check: can a wave starting here survive (with no towers) and leave the map? */
function hasSurvivableRoute(src) {
  const zero = new Array(CELLS).fill(0);
  const resources = [...state.waters, ...state.foods];
  const maps = new Map([[src, dijkstra(src, zero, 0)]]);
  for (const r of resources) {
    if (!zeroMaps.has(r)) zeroMaps.set(r, dijkstra(r, zero, 0));
    maps.set(r, zeroMaps.get(r));
  }
  for (const st of planChains(maps, src, resources).values()) {
    const map = maps.get(st.node);
    for (const side of SIDE_TILES) {
      let tile = -1;
      for (const t of side) if (map.dist[t] < INF && (tile < 0 || map.dist[t] < map.dist[tile])) tile = t;
      if (tile >= 0 && st.t - map.tdr[tile] > 0 && st.h - map.hdr[tile] > 0) return true;
    }
  }
  return false;
}

function routes(towers, spawn, cap = MAX_ROUTES, weights = [0, ...state.weights]) {
  const src = tileId(...spawn);
  const key = towers.map(t => (t[0] * GRID + t[1]) + "." + t[2] + (t[3] || 0)).sort().join() + "|" + src + "|" + cap + "|" + weights.join();
  if (routeCache.has(key)) return routeCache.get(key);

  const danger = dangerMap(towers);
  const walls = new Set(towers.filter(t => TOWER_TYPES[t[2]].wall).map(t => tileId(t[0], t[1])));
  const found = [], seen = new Set();
  const add = (path, side) => {
    const id = path.join();
    if (seen.has(id)) return;
    seen.add(id);
    const meters = simulateMeters(path, walls);
    found.push({ path, side, risk: path.reduce((sum, tile) => sum + danger[tile], 0), ...meters });
  };

  const resources = [...state.waters, ...state.foods];
  const nodes = [src, ...resources];
  const alternatives = cap > DEEP_ROUTES;
  let fallbackMap = null;

  for (const weight of weights) {
    const maps = new Map(nodes.map(n => [n, dijkstra(n, danger, weight, walls)]));
    if (!fallbackMap) fallbackMap = maps.get(src);
    const exitCache = new Map();
    const bestExit = (node, side) => {
      const id = node * 4 + side;
      if (exitCache.has(id)) return exitCache.get(id);
      const map = maps.get(node);
      let tile = -1;
      for (const t of SIDE_TILES[side]) if (map.dist[t] < INF && (tile < 0 || map.dist[t] < map.dist[tile])) tile = t;
      const result = tile < 0 ? null : { tile, cost: map.dist[tile], t: map.tdr[tile], h: map.hdr[tile] };
      exitCache.set(id, result);
      return result;
    };

    // cheapest feasible itinerary to one side using only the given resources
    const solve = (list, side) => {
      const chains = planChains(maps, src, list);
      let best = null;
      for (const [key, st] of chains) {
        const exit = bestExit(st.node, side);
        if (!exit || st.t - exit.t <= 0 || st.h - exit.h <= 0) continue;
        if (!best || st.cost + exit.cost < best.total) best = { key, exit, total: st.cost + exit.cost };
      }
      if (!best) return null;
      const stops = [];                                       // spawn, then the resources visited in order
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
      // top of the search only: also "the same trip without one of its stops" for variety
      if (alternatives) {
        for (const stop of first.stops.slice(1, 3)) {
          const alt = solve(resources.filter(r => r !== stop), side);
          if (alt) add(assemble(alt), side);
        }
      }
    }
  }

  // no feasible route at all: the wave walks the shortest way out and dies on the road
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