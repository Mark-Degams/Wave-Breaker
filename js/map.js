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
          for (let dx = -reach; dx <= reach; dx++) if (dx * dx + dy * dy <= r * r + 1e-9) list.push([dx, dy]);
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
    const threat = TOWER_TYPES[t[2]].threat;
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
        if (dx * dx + dy * dy <= r * r && inBounds(cx + dx, cy + dy)) out[tileId(cx + dx, cy + dy)] = 1;
      }
    }
  }
  return out;
}

function generateTerrain() {
  setWeather(null);
  for (let attempt = 0; ; attempt++) {
    const t = new Array(CELLS).fill(OPEN);

    const ridges = Math.round((5 + randInt(3)) * AREA);
    for (let k = 0; k < ridges; k++) {
      const length = 8 + randInt(8), horizontal = Math.random() < 0.5;
      let x = 3 + randInt(GRID - 6), y = 3 + randInt(GRID - 6);
      for (let i = 0; i < length; i++) {
        if (inBounds(x, y) && Math.random() > 0.15) t[tileId(x, y)] = MOUNTAIN;
        if (horizontal) { x++; if (Math.random() < 0.2) y += randInt(3) - 1; }
        else            { y++; if (Math.random() < 0.2) x += randInt(3) - 1; }
      }
    }

    const rivers = Math.round((1 + randInt(2)) * SCALE);
    for (let k = 0; k < rivers; k++) {
      const horizontal = Math.random() < 0.5;
      const pos = 4 + randInt(GRID - 8);
      const bridges = new Set();
      const count = Math.round((2 + randInt(2)) * SCALE);
      while (bridges.size < count) bridges.add(3 + randInt(GRID - 6));
      for (let i = 0; i < GRID; i++) {
        const x = horizontal ? i : pos, y = horizontal ? pos : i;
        t[tileId(x, y)] = bridges.has(i) ? BRIDGE : RIVER;
      }
    }

    const mudPatches = Math.round(4 * AREA);
    for (let k = 0; k < mudPatches; k++) {
      const cx = randInt(GRID), cy = randInt(GRID);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const x = cx + dx, y = cy + dy;
          if (inBounds(x, y) && t[tileId(x, y)] === OPEN) t[tileId(x, y)] = MUD;
        }
      }
    }

    const patch = (type, count, minSize, maxSize) => {
      for (let k = 0; k < count; k++) {
        const w = minSize + randInt(maxSize - minSize + 1), h = minSize + randInt(maxSize - minSize + 1);
        const x0 = randInt(GRID - w), y0 = randInt(GRID - h);
        for (let y = y0; y < y0 + h; y++) {
          for (let x = x0; x < x0 + w; x++) {
            const corner = (x === x0 || x === x0 + w - 1) && (y === y0 || y === y0 + h - 1);
            if (!corner && t[tileId(x, y)] === OPEN) t[tileId(x, y)] = type;
          }
        }
      }
    };
    patch(DESERT, Math.round(4 * AREA), 5, 8);
    patch(SNOW, Math.round(4 * AREA), 5, 8);
    patch(FOREST, Math.round(3 * AREA), 3, 5);

    const waters = [], foods = [], spots = [];
    const place = (type, list, [min, max]) => {
      const count = Math.round((min + randInt(max - min + 1)) * AREA);
      for (let tries = 0; tries < 2000 && list.length < count; tries++) {
        const x = 3 + randInt(GRID - 6), y = 3 + randInt(GRID - 6), id = tileId(x, y);
        if (t[id] !== OPEN || spots.some(([sx, sy]) => distSq(x, y, sx, sy) < 25)) continue;
        t[id] = type; list.push(id); spots.push([x, y]);
      }
    };
    place(WATER, waters, WATER_COUNT);
    place(FOOD, foods, FOOD_COUNT);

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