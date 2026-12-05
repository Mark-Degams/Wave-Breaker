"use strict";

const tileId = (x, y) => y * GRID + x;
const tileX = id => id % GRID;
const tileY = id => Math.floor(id / GRID);
const inBounds = (x, y) => x >= 0 && y >= 0 && x < GRID && y < GRID;
const randInt = n => Math.floor(Math.random() * n);
const distSq = (x1, y1, x2, y2) => (x1 - x2) ** 2 + (y1 - y2) ** 2;

/* A tower is [x, y, type, dir, hp, paid]. FOOT[type][dir] lists the tiles it covers, relative to the tower. */
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
function buildFoot(scale) {
  const table = {};
  for (const [id, def] of Object.entries(TOWER_TYPES)) {
    table[id] = [];
    for (let dir = 0; dir < 4; dir++) {
      const list = [];
      if (def.shape === "circle") {
        const r = def.range * scale;
        const reach = Math.ceil(r);
        for (let dy = -reach; dy <= reach; dy++) {
          for (let dx = -reach; dx <= reach; dx++) {
            if (def.hole && dx * dx + dy * dy < def.hole * def.hole - 1e-9) continue;
            if (dx * dx + dy * dy <= r * r + 1e-9) list.push([dx, dy]);
          }
        }
      } else if (def.shape === "forward") {
        const [fx, fy] = DIRS[dir], px = -fy, py = fx;
        for (let f = 1; f <= Math.floor(def.length * scale + 1e-9); f++) {
          for (let s = -def.half; s <= def.half; s++) list.push([fx * f + px * s, fy * f + py * s]);
        }
      }
      table[id].push({ list, set: new Set(list.map(([dx, dy]) => dx * 64 + dy)) });
    }
  }
  return table;
}
const FOOT = buildFoot(1);
const FOG_FOOT = buildFoot(WEATHER.fog.range);
let FT = FOOT;
const inTowerRange = (x, y, t) => FT[t[2]][t[3] || 0].set.has((x - t[0]) * 64 + (y - t[1]));

/* the net launcher's aim zone: a pixel circle of whole tiles (tile centres within AIM_R + 0.5 of the aim tile) */
const AIM_TILES = (() => {
  const out = [], r = AIM_R + 0.5, reach = Math.ceil(r);
  for (let dy = -reach; dy <= reach; dy++) for (let dx = -reach; dx <= reach; dx++) if (dx * dx + dy * dy <= r * r) out.push([dx, dy]);
  return out;
})();
const AIM_SET = new Set(AIM_TILES.map(([dx, dy]) => dx * 64 + dy));

const aimInRange = (t, ax, ay) => distSq(t[0], t[1], ax, ay) <= TOWER_TYPES[t[2]].range ** 2;
/* net launcher aim lives in t[7], t[8]; until the player aims it points 4 tiles along t[3] */
function aimOf(t) {
  if (t[7] !== undefined) return [t[7], t[8]];
  const [fx, fy] = DIRS[t[3] || 0];
  return [t[0] + fx * 4, t[1] + fy * 4];
}

const spawnInfo = wave => state.spawns[Math.min(wave, MAX_WAVES - 1)];
const spawnTile = wave => spawnInfo(wave).tile;

function inNoBuildZone(x, y, wave = state.wave) {
  const [rx, ry] = spawnInfo(wave).region;
  const m = ZONE_MARGIN, s = REGION_SIZE - 1;
  return x >= rx - m && x <= rx + s + m && y >= ry - m && y <= ry + s + m;
}

const isSolid = type => type === MOUNTAIN || type === RIVER;

function canBuild(x, y, wave = state.wave, forWall = false) {
  const id = tileId(x, y), type = state.terrain[id];
  return !isSolid(type) && (forWall || type !== BRIDGE) && type !== WATER && type !== FOOD &&
         !state.protect[id] && !inNoBuildZone(x, y, wave);
}

function dangerMap(towers) {
  const danger = new Array(CELLS).fill(0);
  for (const t of towers) {
    const threat = TOWER_TYPES[t[2]].threat * (TOWER_TYPES[t[2]].planFactor || 1);
    for (const [dx, dy] of FT[t[2]][t[3] || 0].list) {
      const x = t[0] + dx, y = t[1] + dy;
      if (inBounds(x, y)) danger[tileId(x, y)] += threat;
    }
  }
  return danger;
}

const WX = { type: "clear", dry: -1, thirst: 1, hunger: 1, speed: 1, key: "clear:-1" };
let wxCurrent = null, wxSavedWaters = null;

function setWeather(forecast) {
  if (wxCurrent && wxCurrent.dry >= 0) {
    state.terrain[wxCurrent.dry] = WATER;
    state.waters = wxSavedWaters;
  }
  wxCurrent = forecast;
  const f = forecast || { type: "clear", dry: -1 }, info = WEATHER[f.type];
  Object.assign(WX, { type: f.type, dry: f.dry, thirst: info.thirst || 1, hunger: info.hunger || 1, speed: info.speed || 1, key: f.type + ":" + f.dry });
  FT = info.range ? FOG_FOOT : FOOT;
  if (f.dry >= 0) {
    wxSavedWaters = state.waters;
    state.waters = state.waters.filter(w => w !== f.dry);
    state.terrain[f.dry] = OPEN;
  }
}

function withWeather(wave, fn) {
  const prev = wxCurrent;
  setWeather(state.weather[Math.min(wave, MAX_WAVES - 1)] || null);
  try { return fn(); } finally { setWeather(prev); }
}

function rollWeather() {
  const list = [{ type: "clear", dry: -1 }];
  for (let w = 1; w < MAX_WAVES; w++) {
    let type = WEATHER_POOL[randInt(WEATHER_POOL.length)], dry = -1;
    const src = tileId(...state.spawns[w].tile);
    if (type === "heat" && !hasSurvivableRoute(src, 1.5, 1)) type = "clear";
    if (type === "cold" && !hasSurvivableRoute(src, 1, 1.5)) type = "clear";
    if (type === "drought") {
      const order = state.waters.slice().sort(() => Math.random() - 0.5);
      dry = order.find(id => hasSurvivableRoute(src, 1, 1, id));
      if (dry === undefined) { type = "clear"; dry = -1; }
    }
    list.push({ type, dry });
  }
  return list;
}

function regionOk(rx, ry, anchor, prev) {
  const lo = REGION_BORDER_GAP, hi = GRID - REGION_SIZE - REGION_BORDER_GAP;
  if (rx < lo || rx > hi || ry < lo || ry > hi) return false;
  if (anchor) {
    if (Math.abs(rx - anchor.region[0]) > SPAWN_RANGE || Math.abs(ry - anchor.region[1]) > SPAWN_RANGE) return false;
  } else if (Math.min(rx, ry, GRID - REGION_SIZE - rx, GRID - REGION_SIZE - ry) > REGION_MAX_GAP) return false;
  return !(prev && rx === prev.region[0] && ry === prev.region[1]);
}

function rollRegion(anchor, prev) {
  const span = GRID - 2 * REGION_BORDER_GAP - REGION_SIZE + 1;
  if (anchor) {
    for (let i = 0; i < 300; i++) {
      const rx = anchor.region[0] + randInt(2 * SPAWN_RANGE + 1) - SPAWN_RANGE;
      const ry = anchor.region[1] + randInt(2 * SPAWN_RANGE + 1) - SPAWN_RANGE;
      if (regionOk(rx, ry, anchor, prev)) return [rx, ry];
    }
    return anchor.region.slice();
  }
  for (;;) {
    const rx = REGION_BORDER_GAP + randInt(span), ry = REGION_BORDER_GAP + randInt(span);
    if (regionOk(rx, ry, null, null)) return [rx, ry];
  }
}

function protectMap(waters, foods) {
  const out = new Array(CELLS).fill(0), r = PROTECT_RADIUS;
  for (const id of [...waters, ...foods]) {
    const cx = tileX(id), cy = tileY(id);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (inBounds(cx + dx, cy + dy)) out[tileId(cx + dx, cy + dy)] = 1;
      }
    }
  }
  return out;
}

/* smooth value noise on a coarse lattice (bigger cell = broader features). Uses Math.random, so seeded matches stay repeatable. */
function makeNoise(cell) {
  const n = Math.ceil(GRID / cell) + 3, lat = [];
  for (let i = 0; i < n * n; i++) lat.push(Math.random());
  const smooth = v => v * v * (3 - 2 * v);
  return (x, y) => {
    const gx = x / cell, gy = y / cell, ix = Math.floor(gx), iy = Math.floor(gy);
    const fx = smooth(gx - ix), fy = smooth(gy - iy);
    const a = lat[iy * n + ix], b = lat[iy * n + ix + 1], c = lat[(iy + 1) * n + ix], d = lat[(iy + 1) * n + ix + 1];
    return (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy;
  };
}
const percentile = (values, p) => values.slice().sort((a, b) => a - b)[Math.min(values.length - 1, Math.floor(values.length * p))];
const OPEN_LEFT = 0.12;        // share of the normal land that stays normal (0.10 to 0.20 = 80-90% covered)
const MOUNTAIN_CUT = 0.93;     // higher = fewer mountains

function generateTerrain() {
  setWeather(null);
  for (let attempt = 0; ; attempt++) {
        const t = new Array(CELLS).fill(OPEN);

    // broad noise fields: elevation (mountains), temperature (snow cold, desert hot), moisture (forest, mud)
    const field = cell => {
      const big = makeNoise(cell), fine = makeNoise(Math.max(3, Math.round(cell / 2.5)));
      return (x, y) => 0.7 * big(x, y) + 0.3 * fine(x, y);
    };
    const elevF = field(10), tempF = field(16), wetF = field(12), gapF = makeNoise(4);
    const elev = new Array(CELLS), temp = new Array(CELLS), wet = new Array(CELLS);
    for (let id = 0; id < CELLS; id++) {
      const x = tileX(id), y = tileY(id);
      elev[id] = elevF(x, y); temp[id] = tempF(x, y); wet[id] = wetF(x, y);
    }

    // mountains: thin ridges. High ground with noisy gaps, then solid interiors are hollowed out
    const peak = percentile(elev, MOUNTAIN_CUT);
    for (let id = 0; id < CELLS; id++) {
      const x = tileX(id), y = tileY(id);
      if (x < 3 || y < 3 || x > GRID - 4 || y > GRID - 4) continue;
      if (elev[id] >= peak && gapF(x, y) > 0.4) t[id] = MOUNTAIN;
    }
    const inner = [];
    for (let id = 0; id < CELLS; id++) {
      if (t[id] !== MOUNTAIN) continue;
      const x = tileX(id), y = tileY(id);
      let around = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if ((dx || dy) && inBounds(x + dx, y + dy) && t[tileId(x + dx, y + dy)] === MOUNTAIN) around++;
      }
      if (around >= 6 && Math.random() < 0.7) inner.push(id);
    }
    for (const id of inner) t[id] = OPEN;

    // meandering rivers; a bend fills both tiles so there is no diagonal gap to slip through
    const rivers = Math.round((1 + randInt(2)) * SCALE);
    for (let k = 0; k < rivers; k++) {
      const horizontal = Math.random() < 0.5;
      let pos = 6 + randInt(GRID - 12);
      const bridges = [], count = Math.round((2 + randInt(2)) * SCALE);
      for (let tries = 0; tries < 200 && bridges.length < count; tries++) {
        const b = 3 + randInt(GRID - 6);
        if (bridges.every(o => Math.abs(o - b) >= 6)) bridges.push(b);
      }
      for (let i = 0; i < GRID; i++) {
        const prev = pos;
        if (Math.random() < 0.3) pos = Math.max(4, Math.min(GRID - 5, pos + (Math.random() < 0.5 ? -1 : 1)));
        for (let p = Math.min(prev, pos); p <= Math.max(prev, pos); p++) {
          const x = horizontal ? i : p, y = horizontal ? p : i;
          t[tileId(x, y)] = bridges.includes(i) ? BRIDGE : RIVER;
        }
      }
    }

    // muddy riverbanks
    const banks = [];
    for (let id = 0; id < CELLS; id++) {
      if (t[id] !== OPEN) continue;
      const x = tileX(id), y = tileY(id);
      const wetSide = MOVES.some(([dx, dy]) => inBounds(x + dx, y + dy) && (t[tileId(x + dx, y + dy)] === RIVER || t[tileId(x + dx, y + dy)] === BRIDGE));
      if (wetSide && Math.random() < 0.5) banks.push(id);
    }
    for (const id of banks) t[id] = MUD;

    const waters = [], foods = [], spots = [];
    const place = (type, list, [min, max]) => {
      const count = Math.round((min + randInt(max - min + 1)) * AREA);
      for (let misses = 0; list.length < count && misses < 60; ) {
        let best = null, bestD = -1;
        for (let tries = 0; tries < 30; tries++) {          // best of 30 candidates = the one farthest from the rest
          const x = 3 + randInt(GRID - 6), y = 3 + randInt(GRID - 6);
          if (t[tileId(x, y)] !== OPEN) continue;
          const d = spots.reduce((m, [sx, sy]) => Math.min(m, distSq(x, y, sx, sy)), INF);
          if (d >= 25 && d > bestD) { best = [x, y]; bestD = d; }
        }
        if (!best) { misses++; continue; }
        const id = tileId(best[0], best[1]);
        t[id] = type; list.push(id); spots.push(best);
      }
    };
    place(WATER, waters, WATER_COUNT);
    place(FOOD, foods, FOOD_COUNT);

    // biomes cover almost all the normal land that is left: coldest quarter snow, hottest quarter desert,
    // the middle by moisture (wettest mud, then forest). Only the driest middle stays normal, as small patches.
    const free = [];
    for (let id = 0; id < CELLS; id++) if (t[id] === OPEN) free.push(id);
    const cold = percentile(free.map(id => temp[id]), 0.24), hot = percentile(free.map(id => temp[id]), 0.76);
    const mid = free.filter(id => temp[id] > cold && temp[id] < hot);
    const midWet = mid.map(id => wet[id]);
    const keepBelow = percentile(midWet, Math.min(0.9, OPEN_LEFT * free.length / Math.max(1, mid.length)));
    const mudFrom = percentile(midWet, 0.88);
    for (const id of free) {
      if (temp[id] <= cold) t[id] = SNOW;
      else if (temp[id] >= hot) t[id] = DESERT;
      else if (wet[id] >= mudFrom) t[id] = MUD;
      else if (wet[id] >= keepBelow) t[id] = FOREST;
    }

    Object.assign(state, { terrain: t, waters, foods, spawns: [], weather: [], protect: protectMap(waters, foods) });
    clearRouteCache();
    const spawns = [];
    for (let w = 0; w < MAX_WAVES; w++) {
      let spawn = null;
      for (let tries = 0; tries < 80 && !spawn; tries++) {
        const [rx, ry] = rollRegion(spawns[0], spawns[w - 1]);
        const free = [];
        for (let y = ry; y < ry + REGION_SIZE; y++) {
          for (let x = rx; x < rx + REGION_SIZE; x++) if (!isSolid(t[tileId(x, y)])) free.push([x, y]);
        }
        if (!free.length) continue;
        const tile = free[randInt(free.length)];
        if (attempt > 300 || spawnIsGood(tile)) spawn = { region: [rx, ry], tile };
      }
      if (!spawn) break;
      spawns.push(spawn);
    }
    state.spawns = spawns;
    clearRouteCache();
    if (spawns.length === MAX_WAVES && waters.length >= WATER_COUNT[0] && foods.length >= FOOD_COUNT[0]) {
      state.weather = rollWeather();
      return;
    }
  }
}

function spawnIsGood(tile) {
  const src = tileId(...tile);
  const map = dijkstra(src, new Array(CELLS).fill(0), 0);
  if ([...state.waters, ...state.foods].some(id => map.dist[id] >= INF)) return false;
  if (SIDE_TILES.flat().filter(id => map.dist[id] < INF).length < 20) return false;
  return feasibleSides(src).size >= 2;
}