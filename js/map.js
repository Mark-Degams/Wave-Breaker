"use strict";

const tileId = (x, y) => y * GRID + x;
const tileX = id => id % GRID;
const tileY = id => Math.floor(id / GRID);
const inBounds = (x, y) => x >= 0 && y >= 0 && x < GRID && y < GRID;
const OFFSET_STRIDE = 2 * Math.max(...Object.values(DIFFICULTY).map(d => d.grid)) - 1;
const randInt = n => Math.floor(Math.random() * n);
const distSq = (x1, y1, x2, y2) => (x1 - x2) ** 2 + (y1 - y2) ** 2;

/* A tower is [x, y, type, dir, hp, paid]. FOOT[type][dir] lists the tiles it covers, relative to the tower. */
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
/* slot 4 of a footprint table is the high-ground footprint (a lookout on a mountain: longer reach, bigger blind zone) */
const HIGH = 4;
/* floodlight beam mode: slots 5..8 are the cone facing up, right, down, left (slot 0 stays the circle) */
const CONE = 5;
function coneTiles(range, spread, dir) {
  const list = [], reach = Math.ceil(range), [fx, fy] = DIRS[dir], px = -fy, py = fx;
  for (let dy = -reach; dy <= reach; dy++) {
    for (let dx = -reach; dx <= reach; dx++) {
      const d2 = dx * dx + dy * dy, f = dx * fx + dy * fy, s = dx * px + dy * py;
      if (d2 <= 2.25 || (f >= 0 && d2 <= range * range + 1e-9 && Math.abs(s) <= f * spread + 0.5)) list.push([dx, dy]);   // d2 <= 2.25: the 3x3 around the lamp is always lit
    }
  }
  return list;
}
function circleTiles(r, hole) {
  const list = [], reach = Math.ceil(r);
  for (let dy = -reach; dy <= reach; dy++) {
    for (let dx = -reach; dx <= reach; dx++) {
      if (hole && dx * dx + dy * dy < hole * hole - 1e-9) continue;
      if (dx * dx + dy * dy <= r * r + 1e-9) list.push([dx, dy]);
    }
  }
  return list;
}
/* Patrol dock: it stands on the riverbank and its boat sails the river tiles connected to it (bridges do not cut the river) within
   `range` tiles of the dock. The tower's footprint is every tile within BOAT.reach of that water. It depends on the map, so each dock
   stores WET_BASE + its tile id in the dir slot (t[3]) and the table below works the footprint out on demand (cached per terrain). */
const WET_BASE = 100;
let wetEpoch = 0, wetCache = { epoch: -1, zones: new Map(), foot: new Map() };
function resetWet() { wetEpoch++; }
const isWaterway = ty => ty === RIVER || ty === BRIDGE;
const nextToRiver = (x, y) => MOVES.some(([dx, dy]) => inBounds(x + dx, y + dy) && state.terrain[tileId(x + dx, y + dy)] === RIVER);
function wetData() {
  if (wetCache.epoch !== wetEpoch) wetCache = { epoch: wetEpoch, zones: new Map(), foot: new Map(), gates: null };
  return wetCache;
}
/* Drawbridges: a built, standing gate on a bridge tile is open (t[12] === 1) or closed. The sets are cached with the water data, so anything that
   changes a gate (build, finish, sell, open/close, break) calls resetWet(). Boats sail river tiles; a bridge stops them unless its gate is open. */
function gateSets() {
  const c = wetData();
  if (!c.gates) {
    c.gates = { open: new Set(), closed: new Set() };
    for (const t of state.towers) {
      if (!TOWER_TYPES[t[2]].bridge || t[6] > 0 || towerHp(t) <= 0) continue;
      (t[12] === 1 ? c.gates.open : c.gates.closed).add(tileId(t[0], t[1]));
    }
  }
  return c.gates;
}
const gateOpenAt = id => gateSets().open.has(id);
const gateClosedAt = id => gateSets().closed.has(id);
const isGateOpen = t => !!TOWER_TYPES[t[2]].bridge && t[12] === 1;
const boatTile = id => { const ty = state.terrain[id]; return ty === RIVER || (ty === BRIDGE && gateOpenAt(id)); };
/* does the walkway of the bridge on this tile run up and down (water to its left and right)? */
function bridgeVertical(x, y) {
  const at = (a, b) => inBounds(a, b) ? state.terrain[tileId(a, b)] : -1;
  return at(x - 1, y) === -1 || isWaterway(at(x - 1, y)) || isWaterway(at(x + 1, y));
}
/* the river tiles next to the dock plus everything connected to them through river and bridge tiles, within `radius` of the dock (breadth-first order) */
function waterZone(hx, hy, radius) {
  const c = wetData(), key = hx + "," + hy + "," + radius;
  let z = c.zones.get(key);
  if (z) return z;
  z = [];
  const seen = new Set(), r2 = radius * radius + 1e-9;
  const visit = (x, y) => {
    if (!inBounds(x, y) || (x - hx) ** 2 + (y - hy) ** 2 > r2) return;
    const id = tileId(x, y);
    if (seen.has(id) || !boatTile(id)) return;
    seen.add(id); z.push(id);
  };
  for (const [dx, dy] of MOVES) visit(hx + dx, hy + dy);
  for (let i = 0; i < z.length; i++) for (const [dx, dy] of MOVES) visit(tileX(z[i]) + dx, tileY(z[i]) + dy);
  c.zones.set(key, z);
  return z;
}
function wetFoot(slot, range) {
  if (!(slot >= WET_BASE)) return { list: [], set: new Set() };
  const c = wetData(), key = slot + ":" + range;
  let f = c.foot.get(key);
  if (f) return f;
  const id = slot - WET_BASE, cx = tileX(id), cy = tileY(id), r = BOAT.reach, seen = new Set(), list = [];
  for (const zid of waterZone(cx, cy, range)) {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const x = tileX(zid) + dx, y = tileY(zid) + dy;
      if (dx * dx + dy * dy > r * r || !inBounds(x, y) || seen.has(tileId(x, y))) continue;
      seen.add(tileId(x, y));
      list.push([x - cx, y - cy]);
    }
  }
  f = { list, set: new Set(list.map(([dx, dy]) => dx * OFFSET_STRIDE + dy)) };
  c.foot.set(key, f);
  return f;
}
const wetTable = (def, scale) => new Proxy({}, { get: (_, k) => (typeof k === "string" && /^\d+$/.test(k) ? wetFoot(+k, def.range * scale) : undefined) });

function buildFoot(scale) {
  const table = {};
  for (const [id, def] of Object.entries(TOWER_TYPES)) {
    if (def.wet) { table[id] = wetTable(def, scale); continue; }
    table[id] = [];
    for (let dir = 0; dir < 4; dir++) {
      let list = [];
      if (def.shape === "circle") {
        list = circleTiles(def.range * (def.light || def.noFog ? 1 : scale), def.hole);   // fog never shortens a floodlight, radio mast or camera trap
      } else if (def.shape === "forward") {
        const [fx, fy] = DIRS[dir], px = -fy, py = fx;
        for (let f = 1; f <= Math.floor(def.length * scale + 1e-9); f++) {
          for (let s = -def.half; s <= def.half; s++) list.push([fx * f + px * s, fy * f + py * s]);
        }
      }
      table[id].push({ list, set: new Set(list.map(([dx, dy]) => dx * OFFSET_STRIDE + dy)) });
    }
    if (def.cone) {
      for (let dir = 0; dir < 4; dir++) {
        const list = coneTiles(def.cone.range * (def.light || def.noFog ? 1 : scale), def.cone.spread, dir);
        table[id][CONE + dir] = { list, set: new Set(list.map(([dx, dy]) => dx * OFFSET_STRIDE + dy)) };
      }
    }
    if (def.high) {
      const list = circleTiles(def.range * scale * def.high.range, (def.hole || 0) * (def.high.hole || 1));
      table[id][HIGH] = { list, set: new Set(list.map(([dx, dy]) => dx * OFFSET_STRIDE + dy)) };
    }
  }
  return table;
}
const FOOT = buildFoot(1);
const FOG_FOOT = buildFoot(WEATHER.fog.range);
let FT = FOOT;
/* what goes in a new tower's dir slot: the high-ground footprint when a lookout stands on a mountain, else its facing */
function footFor(type, x, y, dir = 0) {
  const def = TOWER_TYPES[type];
  if (def.wet) return WET_BASE + tileId(x, y);
  if (def.high && state.terrain[tileId(x, y)] === MOUNTAIN) return HIGH;
  if (def.cone) return state.lightCone ? CONE + dir : 0;
  return def.shape === "forward" || def.aim ? dir : 0;
}
/* Fog shortens a tower's reach, except on tiles a floodlight lights: there the tower keeps its normal reach (original range
   intersected with the light). `towers` is the list to look for floodlights in (the AI passes its own hypothetical list). */
function litBy(x, y, towers = state.towers) {
  for (const l of towers) {
    if (TOWER_TYPES[l[2]].light && !(l[6] > 0) && towerHp(l) > 0 && FT[l[2]][l[3] || 0].set.has((x - l[0]) * OFFSET_STRIDE + (y - l[1]))) return true;
  }
  return false;
}
function inTowerRange(x, y, t, towers = state.towers) {
  const k = (x - t[0]) * OFFSET_STRIDE + (y - t[1]), d = t[3] || 0;
  if (FT[t[2]][d].set.has(k)) return true;
  return FT === FOG_FOOT && FOOT[t[2]][d].set.has(k) && litBy(x, y, towers);
}
/* every tile a tower reaches right now, as [dx, dy] offsets: the (fog-shortened) footprint plus the lit part of its normal one */
function reachTiles(t, towers = state.towers) {
  const d = t[3] || 0, list = FT[t[2]][d].list;
  if (FT !== FOG_FOOT || TOWER_TYPES[t[2]].light) return list;
  const extra = FOOT[t[2]][d].list.filter(([dx, dy]) => !FT[t[2]][d].set.has(dx * OFFSET_STRIDE + dy) && litBy(t[0] + dx, t[1] + dy, towers));
  return extra.length ? list.concat(extra) : list;
}

/* the net launcher's aim zone: a pixel circle of whole tiles (tile centres within AIM_R + 0.5 of the aim tile) */
const AIM_TILES = (() => {
  const out = [], r = AIM_R + 0.5, reach = Math.ceil(r);
  for (let dy = -reach; dy <= reach; dy++) for (let dx = -reach; dx <= reach; dx++) if (dx * dx + dy * dy <= r * r) out.push([dx, dy]);
  return out;
})();
const AIM_SET = new Set(AIM_TILES.map(([dx, dy]) => dx * OFFSET_STRIDE + dy));

const aimInRange = (t, ax, ay) => distSq(t[0], t[1], ax, ay) <= TOWER_TYPES[t[2]].range ** 2;
/* net launcher aim lives in t[7], t[8]; until the player aims it points 4 tiles along t[3] */
function aimOf(t) {
  if (t[7] !== undefined) return [t[7], t[8]];
  const [fx, fy] = DIRS[t[3] || 0];
  return [t[0] + fx * 4, t[1] + fy * 4];
}

const spawnInfo = wave => state.spawns[wave];
const spawnTile = wave => spawnInfo(wave).tile;

function inNoBuildZone(x, y, wave = state.wave) {
  const [rx, ry] = spawnInfo(wave).region;
  const m = ZONE_MARGIN, s = REGION_SIZE - 1;
  return x >= rx - m && x <= rx + s + m && y >= ry - m && y <= ry + s + m;
}

const sizeOf = type => TOWER_TYPES[type].size || 1;
const covers = (t, x, y) => { const n = sizeOf(t[2]); return x >= t[0] && x < t[0] + n && y >= t[1] && y < t[1] + n; };
const towerAt = (x, y, towers = state.towers) => towers.find(t => covers(t, x, y));
const originFor = (type, x, y) => { const o = (sizeOf(type) - 1) >> 1; return [x - o, y - o]; };
function footTiles(type, x, y) {
  const n = sizeOf(type), out = [];
  for (let dy = 0; dy < n; dy++) for (let dx = 0; dx < n; dx++) out.push([x + dx, y + dy]);
  return out;
}
function towerDistSq(t, x, y) {
  const n = sizeOf(t[2]), dx = Math.max(t[0] - x, 0, x - (t[0] + n - 1)), dy = Math.max(t[1] - y, 0, y - (t[1] + n - 1));
  return dx * dx + dy * dy;
}
const canPlace = (type, x, y) => footTiles(type, x, y).every(([px, py]) =>
  inBounds(px, py) && canBuild(px, py, state.wave, onRoad(TOWER_TYPES[type]), type) && !towerAt(px, py) &&
  (!TOWER_TYPES[type].bridge || state.terrain[tileId(px, py)] === BRIDGE));

/* upgrades live in t[9] (damage level) and t[10] (speed level); a missing value is level 1 */
const lvDmg = t => t[9] || 1;
const lvSpd = t => t[10] || 1;
const dmgMult = t => (1 + UPGRADE.dmg * (lvDmg(t) - 1)) * (1 + researchBonus("training"));
/* radio mast: a patrol within range of a built, standing mast fires faster (one bonus, masts do not add up). `towers` is the list to look in (the AI passes its own). */
function radioBoost(t, towers = state.towers) {
  for (const m of towers) {
    if (m === t || !TOWER_TYPES[m[2]].radio || m[6] > 0 || towerHp(m) <= 0) continue;
    if (distSq(t[0], t[1], m[0], m[1]) <= RADIO.range * RADIO.range) return RADIO.rate;
  }
  return 0;
}
const rateMult = (t, towers) => (1 + UPGRADE.spd * (lvSpd(t) - 1)) * (1 + researchBonus("tempo")) * (1 + radioBoost(t, towers));
const attackers = t => 1 + UPGRADE.attackerAt.filter(n => lvDmg(t) + lvSpd(t) - 2 >= n).length;
const powerMult = (t, towers) => dmgMult(t) * rateMult(t, towers) * attackers(t);
const isUpgradable = t => UPGRADE.types.includes(t[2]);
function upgradeCost(t, track) {
  const lv = track === "dmg" ? lvDmg(t) : lvSpd(t);
  return lv >= UPGRADE.maxLevel ? null : Math.round(TOWER_TYPES[t[2]].cost * UPGRADE.cost * (1 + UPGRADE.grow * (lv - 1)));
}

const isSolid = type => type === MOUNTAIN || type === RIVER;

/* towerType is only needed for the special ground rules: a lookout may stand on a mountain, a patrol dock only on the riverbank
   (next to a river tile), and the research center only on snow (unless the map has no free 2x2 patch of snow left, so it can
   never be impossible to build) */
function canBuild(x, y, wave = state.wave, forWall = false, towerType = null) {
  const id = tileId(x, y), type = state.terrain[id], def = towerType ? TOWER_TYPES[towerType] : null;
  const highGround = type === MOUNTAIN && !!def && !!def.high;
  const ok = (highGround || !isSolid(type)) && (forWall || type !== BRIDGE) && type !== WATER && type !== FOOD &&
             !state.protect[id] && !inNoBuildZone(x, y, wave);
  if (!ok || !def) return ok;
  if (def.wet && !nextToRiver(x, y)) return false;
  if (def.snow && type !== SNOW && snowSpotExists(wave)) return false;
  return true;
}
let snowSpot = { key: "", ok: false };
function snowSpotExists(wave = state.wave) {
  const key = wetEpoch + ":" + wave + ":" + state.towers.length;
  if (snowSpot.key === key) return snowSpot.ok;
  let ok = false;
  for (let y = 0; y < GRID - 1 && !ok; y++) for (let x = 0; x < GRID - 1 && !ok; x++) {
    ok = [[0, 0], [1, 0], [0, 1], [1, 1]].every(([dx, dy]) => state.terrain[tileId(x + dx, y + dy)] === SNOW && canBuild(x + dx, y + dy, wave) && !towerAt(x + dx, y + dy));
  }
  snowSpot = { key, ok };
  return ok;
}

/* a tower's damage goes into its sandbag shield (t[11]) first, then its health */
function damageTower(t, amount) {
  const s = t[11] || 0;
  if (s > 0) { const a = Math.min(s, amount); t[11] = s - a; amount -= a; }
  if (amount > 0) t[4] = towerHp(t) - amount;
}

function dangerMap(towers) {
  const danger = new Array(CELLS).fill(0);
  for (const t of towers) {
    const threat = TOWER_TYPES[t[2]].threat * (TOWER_TYPES[t[2]].planFactor || 1) * Math.sqrt(powerMult(t, towers));
    for (const [dx, dy] of reachTiles(t, towers)) {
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
  setWeather(state.weather[wave] || null);
  try { return fn(); } finally { setWeather(prev); }
}

function rollWeatherFor(w) {
  let type = WEATHER_POOL[randInt(WEATHER_POOL.length)], dry = -1;
  const src = tileId(...state.spawns[w].tile);
  if (type === "heat" && !hasSurvivableRoute(src, 1.5, 1)) type = "clear";
  if (type === "cold" && !hasSurvivableRoute(src, 1, 1.5)) type = "clear";
  if (type === "drought") {
    const order = state.waters.filter(id => !state.minor[id]).sort(() => Math.random() - 0.5);
    dry = order.find(id => hasSurvivableRoute(src, 1, 1, id));
    if (dry === undefined) { type = "clear"; dry = -1; }
  }
  return { type, dry };
}

const REGION_LO = REGION_BORDER_GAP;
const regionDist = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));

/* Day 1: a random zone inside the centre CENTER_SIZE x CENTER_SIZE square. After that the zone creeps: each day it moves at most one box
   (SPAWN_STEP tiles, so the new box touches or overlaps the old one), never onto the boxes of its previous days, never straight back
   on its last direction, and prefers ground it has visited least. If it gets boxed in, it may overlap older boxes a little, but it never jumps more than one box. */
function rollRegion(history) {
  if (!history.length) {
    const start = Math.floor((GRID - CENTER_SIZE) / 2), room = CENTER_SIZE - REGION_SIZE + 1;
    return [start + randInt(room), start + randInt(room)];
  }
  const REGION_HI = GRID - REGION_SIZE - REGION_BORDER_GAP;
  const last = history[history.length - 1], older = history.slice(-SPAWN_TRAIL, -1), prev = history.length > 1 ? history[history.length - 2] : null;
  const heading = prev ? [last[0] - prev[0], last[1] - prev[1]] : null, hl = heading ? Math.hypot(heading[0], heading[1]) : 0;
  const tiers = [
    { step: SPAWN_STEP, sep: SPAWN_SEP, turn: true },
    { step: SPAWN_STEP, sep: SPAWN_SEP, turn: false },
    { step: SPAWN_STEP, sep: 2, turn: false },
    { step: [1, SPAWN_STEP[1]], sep: 0, turn: false }
  ];
  for (const tier of tiers) {
    const pool = [];
    for (let ry = REGION_LO; ry <= REGION_HI; ry++) {
      for (let rx = REGION_LO; rx <= REGION_HI; rx++) {
        const c = [rx, ry], step = regionDist(c, last);
        if (step < tier.step[0] || step > tier.step[1]) continue;
        if (older.some(p => regionDist(c, p) < tier.sep)) continue;
        if (tier.turn && hl > 0) {
          const dx = rx - last[0], dy = ry - last[1], dl = Math.hypot(dx, dy) || 1;
          if ((dx * heading[0] + dy * heading[1]) / (dl * hl) < -0.3) continue;
        }
        const seen = history.slice(-14).reduce((m, p) => Math.min(m, regionDist(c, p)), 99);
        pool.push({ c, w: 1 + seen });
      }
    }
    if (!pool.length) continue;
    let r = Math.random() * pool.reduce((sum, p) => sum + p.w, 0);
    for (const p of pool) { r -= p.w; if (r <= 0) return p.c; }
    return pool[pool.length - 1].c;
  }
  return last.slice();
}

function rollSpawn(history) {
  for (let tries = 0; tries < 60; tries++) {
    const [rx, ry] = rollRegion(history);
    const free = [];
    for (let y = ry; y < ry + REGION_SIZE; y++) {
      for (let x = rx; x < rx + REGION_SIZE; x++) if (!isSolid(state.terrain[tileId(x, y)])) free.push([x, y]);
    }
    if (!free.length) continue;
    const tile = free[randInt(free.length)];
    if (spawnIsGood(tile)) return { region: [rx, ry], tile };
  }
  return null;
}

/* spawns and weather are rolled one day at a time, a few days ahead of the AI. Call outside withWeather(). */
function extendTimeline(upto) {
  while (state.spawns.length <= upto) {
    const w = state.spawns.length;
    const spawn = rollSpawn(state.spawns.map(s => s.region)) || state.spawns[w - 1];
    state.spawns.push(spawn);
    state.weather.push(w === 0 ? { type: "clear", dry: -1 } : rollWeatherFor(w));
  }
}

/* no-build tiles: a waterhole keeps its 3x3 clear; a supply cache and the small sources only the four tiles touching them, so diagonals stay buildable */
function protectMap(waters, foods, minor = []) {
  const out = new Array(CELLS).fill(0), r = PROTECT_RADIUS;
  const mark = (id, plus) => {
    const cx = tileX(id), cy = tileY(id);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (plus && dx && dy) continue;
        if (inBounds(cx + dx, cy + dy)) out[tileId(cx + dx, cy + dy)] = 1;
      }
    }
  };
  for (const id of waters) mark(id, !!minor[id]);
  for (const id of foods) mark(id, true);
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
/* share of the open land each biome claims; whatever is left stays plain grassland */
const BIOME_SHARE = { snow: 0.14, desert: 0.18, forest: 0.24, mud: 0.06 };
const MOUNTAIN_CUT = 0.93;

function generateTerrain() {
  setWeather(null);
  const riverScale = GRID / 30;
  // Larger reserves add supplies gradually to keep route choices manageable.
  const supplyScale = (51 / 30) * riverScale;
  for (;;) {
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
    const rivers = Math.round((1 + randInt(2)) * riverScale);
    for (let k = 0; k < rivers; k++) {
      const horizontal = Math.random() < 0.5;
      let pos = 6 + randInt(GRID - 12);
      const bridges = [], count = Math.round((2 + randInt(2)) * riverScale);
      for (let tries = 0; tries < 200 && bridges.length < count; tries++) {
        const b = 3 + randInt(GRID - 6);
        if (bridges.every(o => Math.abs(o - b) >= 6)) bridges.push(b);
      }
      for (let i = 0; i < GRID; i++) {
        const prev = pos;
        if (!bridges.includes(i) && Math.random() < 0.3) pos = Math.max(4, Math.min(GRID - 5, pos + (Math.random() < 0.5 ? -1 : 1)));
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
      if (wetSide && Math.random() < 0.3) banks.push(id);
    }
    for (const id of banks) t[id] = MUD;

    const waters = [], foods = [], spots = [], minor = new Array(CELLS).fill(0);
    const res = (DIFFICULTY[state.depth] || DIFFICULTY[2]).res || 1;
    const gap = res >= 1.5 ? 12 : res > 1 ? 16 : 25;   // more sources on the map = they may sit a bit closer together
    // charges > 0 makes a small source: it goes in the same lists (so routes use it) but feeds only that many poachers a day
    const place = (type, list, [min, max], charges = 0) => {
      const n = Math.round((min + randInt(max - min + 1)) * supplyScale * res), count = charges ? list.length + n : n;
      for (let misses = 0; list.length < count && misses < 60; ) {
        let best = null, bestD = -1;
        for (let tries = 0; tries < 30; tries++) {
          const x = 3 + randInt(GRID - 6), y = 3 + randInt(GRID - 6);
          if (t[tileId(x, y)] !== OPEN) continue;
          const d = spots.reduce((m, [sx, sy]) => Math.min(m, distSq(x, y, sx, sy)), INF);
          if (d >= gap && d > bestD) { best = [x, y]; bestD = d; }
        }
        if (!best) { misses++; continue; }
        const id = tileId(best[0], best[1]);
        t[id] = type; list.push(id); spots.push(best);
        if (charges) minor[id] = charges[0] + randInt(charges[1] - charges[0] + 1);
      }
    };
    place(WATER, waters, WATER_COUNT);
    place(FOOD, foods, FOOD_COUNT);
    place(WATER, waters, SMALL_COUNT, SMALL_CHARGES);
    place(FOOD, foods, SMALL_COUNT, SMALL_CHARGES);

    // biomes: cold high ground turns to snow, hot dry ground to desert, wet ground grows forest (conifers hug the snow
    // line), the wettest low ground turns to mud. Everything left stays open grassland, so the map is a patchwork instead
    // of one big forest. A majority filter then removes speckles and leaves clean, natural-looking blobs.
    const free = [];
    for (let id = 0; id < CELLS; id++) if (t[id] === OPEN) free.push(id);
    const grove = makeNoise(5);
    const claimed = new Set();
    const claim = (ids, type) => { for (const id of ids) { t[id] = type; claimed.add(id); } };
    const left = () => free.filter(id => !claimed.has(id));
    const top = (ids, score, share) => {
      const cut = percentile(ids.map(score), 1 - share);
      return ids.filter(id => score(id) >= cut);
    };
    const cool = id => 1 - (temp[id] - 0.3 * (elev[id] - 0.5));
    claim(top(free, cool, BIOME_SHARE.snow), SNOW);
    claim(top(left(), id => temp[id] * 0.6 + (1 - wet[id]) * 0.4, BIOME_SHARE.desert), DESERT);
    const snowLine = percentile(free.map(cool), 0.72);
    claim(top(left(), id => wet[id] * 0.62 + grove(tileX(id), tileY(id)) * 0.38 + (cool(id) >= snowLine ? 0.1 : 0), BIOME_SHARE.forest / (1 - BIOME_SHARE.snow - BIOME_SHARE.desert)), FOREST);
    claim(top(left(), id => wet[id], BIOME_SHARE.mud), MUD);

    const biomeTile = type => type === OPEN || type === SNOW || type === DESERT || type === FOREST || type === MUD;
    for (let pass = 0; pass < 2; pass++) {
      const next = t.slice();
      for (let id = 0; id < CELLS; id++) {
        if (!biomeTile(t[id])) continue;
        const x = tileX(id), y = tileY(id);
        if (MOVES.some(([dx, dy]) => inBounds(x + dx, y + dy) && (t[tileId(x + dx, y + dy)] === RIVER || t[tileId(x + dx, y + dy)] === BRIDGE))) continue;
        const counts = new Map();
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          if ((!dx && !dy) || !inBounds(x + dx, y + dy)) continue;
          const o = t[tileId(x + dx, y + dy)];
          if (biomeTile(o)) counts.set(o, (counts.get(o) || 0) + 1);
        }
        let win = t[id], n = 0;
        for (const [type, c] of counts) if (c > n) { win = type; n = c; }
        if (win !== t[id] && n >= 5) next[id] = win;
      }
      for (let id = 0; id < CELLS; id++) t[id] = next[id];
    }

    Object.assign(state, { terrain: t, waters, foods, spawns: [], weather: [], minor, protect: protectMap(waters, foods, minor) });
    clearRouteCache();
    resetWet();
    if (waters.length < WATER_COUNT[0] || foods.length < FOOD_COUNT[0]) continue;
    const first = rollSpawn([]);
    if (!first) continue;
    state.spawns = [first];
    state.weather = [{ type: "clear", dry: -1 }];
    extendTimeline(SPAWN_LOOKAHEAD);
    return;
  }
}

function spawnIsGood(tile) {
  const src = tileId(...tile);
  const map = dijkstra(src, new Array(CELLS).fill(0), 0);
  if ([...state.waters, ...state.foods].some(id => map.dist[id] >= INF)) return false;
  if (SIDE_TILES.flat().filter(id => map.dist[id] < INF).length < 20) return false;
  return feasibleSides(src).size >= 3;
}