"use strict";

/* ===== Small helpers ===== */
const tileId = (x, y) => y * GRID + x;
const tileX = id => id % GRID;
const tileY = id => Math.floor(id / GRID);
const inBounds = (x, y) => x >= 0 && y >= 0 && x < GRID && y < GRID;
const randInt = n => Math.floor(Math.random() * n);
const distSq = (x1, y1, x2, y2) => (x1 - x2) ** 2 + (y1 - y2) ** 2;

const inTowerRange = (x, y, [tx, ty]) => distSq(x, y, tx, ty) <= TOWER_RANGE ** 2;

/* spawn of a given wave (clamped, so lookahead past the last wave is safe) */
const spawnInfo = wave => state.spawns[Math.min(wave, MAX_WAVES - 1)];
const spawnTile = wave => spawnInfo(wave).tile;

/* no building inside (or just around) the spawn region of the wave being played */
function inNoBuildZone(x, y, wave = state.wave) {
  const [rx, ry] = spawnInfo(wave).region;
  const m = ZONE_MARGIN, s = REGION_SIZE - 1;
  return x >= rx - m && x <= rx + s + m && y >= ry - m && y <= ry + s + m;
}

/* mountains and rivers cannot be walked on; a bridge is a gap in a river */
const isSolid = type => type === MOUNTAIN || type === RIVER;

function canBuild(x, y, wave = state.wave) {
  const type = state.terrain[tileId(x, y)];
  return !isSolid(type) && type !== BRIDGE && type !== WATER && type !== FOOD && !inNoBuildZone(x, y, wave);
}

/* health of enemy number `index` (0-9) in a given wave */
function enemyHealth(index, wave) {
  const growth = DIFFICULTY[state.depth].growth;
  return Math.round((index + 1) * 3 * (1 + growth * wave));
}

/* ===== Danger map: how many towers cover each tile ===== */
function dangerMap(towers) {
  const danger = new Array(CELLS).fill(0);
  const r = TOWER_RANGE;
  for (const tower of towers) {
    const [tx, ty] = tower;
    for (let y = Math.max(0, ty - r); y <= Math.min(GRID - 1, ty + r); y++) {
      for (let x = Math.max(0, tx - r); x <= Math.min(GRID - 1, tx + r); x++) {
        if (inTowerRange(x, y, tower)) danger[tileId(x, y)]++;
      }
    }
  }
  return danger;
}

/* ===== Random map =====
   mountain ridges (8-15 tiles, with gaps), rivers with bridges, mud, desert, snow, forest,
   water, food, 10 pre-rolled spawns.
   Retries until every spawn can reach every resource and many border tiles,
   and until a route with no death from thirst or hunger exists.                  */
function generateTerrain() {
  for (let attempt = 0; ; attempt++) {
    const t = new Array(CELLS).fill(OPEN);

    // 5-7 mountain ridges; each tile has a 15% chance to be left open (a gap)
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

    // rivers: full lines across the map, crossable only at a few bridges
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

    // 4 mud patches (3 x 3)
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

    // terrain patches on open tiles: desert (2x thirst), snow (2x hunger), forest (towers deal half damage)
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

    // water and food: on open tiles, at least 5 tiles apart, away from the border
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

    // roll all spawn regions now (4 x 4, ring-shaped); a region whose spawn tile is stuck or cannot
    // survive is simply rolled again, so one bad spot never throws away the whole map
    Object.assign(state, { terrain: t, waters, foods, spawns: [] });
    clearRouteCache();
    const spawns = [];
    const span = GRID - 2 * REGION_BORDER_GAP - REGION_SIZE + 1;
    for (let w = 0; w < MAX_WAVES; w++) {
      let spawn = null;
      for (let tries = 0; tries < 80 && !spawn; tries++) {
        let rx, ry;
        do {
          rx = REGION_BORDER_GAP + randInt(span); ry = REGION_BORDER_GAP + randInt(span);
        } while (Math.min(rx, ry, GRID - REGION_SIZE - rx, GRID - REGION_SIZE - ry) > REGION_MAX_GAP);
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
    if (spawns.length === MAX_WAVES && waters.length >= WATER_COUNT[0] && foods.length >= FOOD_COUNT[0]) return;
  }
}

/* a spawn is good if it reaches every resource and 20+ border tiles, and has a route that survives */
function spawnIsGood(tile) {
  const src = tileId(...tile);
  const map = dijkstra(src, new Array(CELLS).fill(0), 0);
  if ([...state.waters, ...state.foods].some(id => map.dist[id] >= INF)) return false;
  if (SIDE_TILES.flat().filter(id => map.dist[id] < INF).length < 20) return false;
  return hasSurvivableRoute(src);
}