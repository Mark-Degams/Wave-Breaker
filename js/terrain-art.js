"use strict";

/* TERRAIN ART (js/terrain-art.js)
   Paints the whole map once into an offscreen canvas and reuses it every frame. Instead of stamping one identical
   sprite per tile it works per pixel:
   - every ground type has a few shades laid out in soft patches plus speckles, so no two tiles look the same
   - a ground type with a higher rank bleeds into its neighbours with a ragged edge (rock > snow > forest floor >
     desert > mud > grass > water), so snow melts into forest, desert fades into grass and banks soften the rivers
   - trees, cacti, rocks, flowers, reeds and mountain peaks are placed from a hash of the tile, so they are stable
   Purely cosmetic: it only reads state.terrain, WX.dry and state.raidedWaters. */
const TerrainArt = (() => {
  const cache = document.createElement("canvas");
  const cctx = cache.getContext("2d");
  let lastTerrain = null, lastKey = "", seed = 1;

  /* ---------- hashing and noise ---------- */
  const hash = (x, y, s = 0) => {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul((seed + s) | 0, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
  const vn = (x, y, sc, s = 0) => {
    const gx = x / sc, gy = y / sc, ix = Math.floor(gx), iy = Math.floor(gy);
    let fx = gx - ix, fy = gy - iy;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const a = hash(ix, iy, s + 100), b = hash(ix + 1, iy, s + 100), c = hash(ix, iy + 1, s + 100), d = hash(ix + 1, iy + 1, s + 100);
    return a + (b - a) * fx + ((c - a) + (a - b - c + d) * fx) * fy;
  };

  /* ---------- colours (packed ABGR for ImageData) ---------- */
  const pack = (r, g, b) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return pack(n >> 16 & 255, n >> 8 & 255, n & 255); };
  const mul = (c, k) => pack(Math.min(255, (c & 255) * k) | 0, Math.min(255, (c >> 8 & 255) * k) | 0, Math.min(255, (c >> 16 & 255) * k) | 0);
  const mix = (a, b, t) => pack(
    ((a & 255) + ((b & 255) - (a & 255)) * t) | 0,
    ((a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t) | 0,
    ((a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t) | 0);

  /* ground classes double as bleed rank */
  const WATER_C = 0, GRASS_C = 1, MUD_C = 2, DESERT_C = 3, FOREST_C = 4, SNOW_C = 5, ROCK_C = 6;
  const PAL = [
    { base: ["#3f9bd0", "#3a92c8", "#348ac0"].map(hex), dark: hex("#2f7fb5"), light: hex("#7cc4e8") },
    { base: ["#95bb6b", "#8db564", "#9cc274"].map(hex), dark: hex("#7ea85a"), light: hex("#b1d386") },
    { base: ["#8d6f4c", "#856744", "#957854"].map(hex), dark: hex("#6c5136"), light: hex("#a58a62") },
    { base: ["#e3c57b", "#dcbd71", "#ebd08a"].map(hex), dark: hex("#c9a95d"), light: hex("#f3deA0".toLowerCase()) },
    { base: ["#6a9558", "#628d50", "#729f60"].map(hex), dark: hex("#527c46"), light: hex("#86b46c") },
    { base: ["#eef4fa", "#e7eff7", "#f6fafe"].map(hex), dark: hex("#cddbea"), light: hex("#ffffff") },
    { base: ["#6d7482", "#646b79", "#767d8c"].map(hex), dark: hex("#4a505d"), light: hex("#8a91a0") }
  ];
  const WET_SAND = hex("#bfb48a"), FOAM = hex("#d4eefa");

  /* ---------- tiny sprites for decoration ('.' = empty) ---------- */
  const OAK = [
    "...ooo...",
    "..oOOOo..",
    ".oOOLOOo.",
    "oOOLLOOOo",
    "oOOOOOOOo",
    "oOOOOOOdo",
    ".ooOOOdo.",
    "..odOdo..",
    "...oTo...",
    "...oTo..."
  ];
  const PINE = [
    "...o...",
    "..opo..",
    "..oSo..",
    ".opSpo.",
    "..ppd..",
    ".opSpdo",
    ".oppdpo",
    "opSpppd",
    "oppppdd",
    "..oTo.."
  ];
  const BUSH = [".ooo.", "oOLOo", "oOOdo"];
  const CACTUS = ["..g..", "g.g.g", "g.g.g", "ggggg", "..g..", "..g..", "..gG."];
  const ROCK = ["..rr.", ".rLRr", "rRRRd"];
  const SHRUB = ["b.b.b", ".bbb.", "..b.."];
  const TREE_PAL = {
    oak:   { o: hex("#2d5a3a"), O: hex("#4b8949"), L: hex("#78b258"), d: hex("#376f42"), T: hex("#6d4827") },
    dry:   { o: hex("#4a5a2c"), O: hex("#8a9a48"), L: hex("#b4b865"), d: hex("#6c7a38"), T: hex("#7a5430") },
    pine:  { o: hex("#1f4a36"), p: hex("#357c52"), S: hex("#4c9a63"), d: hex("#27613f"), T: hex("#5e3f22") },
    snowy: { o: hex("#27495a"), p: hex("#3a7a62"), S: hex("#f4f8fc"), d: hex("#c4d6e6"), T: hex("#5e3f22") }
  };
  const BUSH_PAL = { o: hex("#3a6b3f"), O: hex("#5a9a4c"), L: hex("#82bd5e"), d: hex("#3f7a43") };
  const CACTUS_PAL = { g: hex("#58914c"), G: hex("#3f7040") };
  const ROCK_PAL = {
    grass: { r: hex("#7e8794"), R: hex("#9aa3b0"), L: hex("#b8c0cb"), d: hex("#5d6573") },
    snow:  { r: hex("#7e8794"), R: hex("#f4f8fc"), L: hex("#ffffff"), d: hex("#b8c6d6") },
    sand:  { r: hex("#9c7f55"), R: hex("#c5a572"), L: hex("#dcc08c"), d: hex("#7d6240") }
  };
  const SHRUB_PAL = { b: hex("#8a6a3c") };

  /* ---------- the bake ---------- */
  function bake(terrain) {
    const SIZE = GRID * TILE;
    if (cache.width !== SIZE) cache.width = cache.height = SIZE;
    const img = cctx.createImageData(SIZE, SIZE);
    const buf = new Uint32Array(img.data.buffer);
    const setPx = (x, y, c) => { if (x >= 0 && y >= 0 && x < SIZE && y < SIZE) buf[y * SIZE + x] = c; };
    const getPx = (x, y) => (x >= 0 && y >= 0 && x < SIZE && y < SIZE ? buf[y * SIZE + x] : 0);
    const blit = (spr, pal, x, y) => {
      for (let j = 0; j < spr.length; j++) for (let i = 0; i < spr[j].length; i++) {
        const c = pal[spr[j][i]];
        if (c !== undefined) setPx(x + i, y + j, c);
      }
    };
    const darken = (cx, cy, rx, ry, k) => {
      for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
        if ((x * x) / (rx * rx + 0.1) + (y * y) / (ry * ry + 0.1) > 1) continue;
        const p = getPx(cx + x, cy + y);
        if (p) setPx(cx + x, cy + y, mul(p, k));
      }
    };

    // sample the map so each new reserve gets its own art
    let sum = 7;
    for (let i = 0; i < CELLS; i += 7) sum = (Math.imul(sum, 31) + terrain[i] + 1) | 0;
    seed = sum;

    const tt = (x, y) => (x < 0 || y < 0 || x >= GRID || y >= GRID ? -1 : terrain[tileId(x, y)]);
    const isWaterish = type => type === RIVER || type === BRIDGE;
    const dry = WX.dry;

    // 1. ground class per tile. Waterholes and caches borrow the class of whatever surrounds them.
    const cls = new Array(CELLS).fill(GRASS_C);
    const baseCls = type =>
      type === MUD ? MUD_C : type === DESERT ? DESERT_C : type === FOREST ? FOREST_C : type === SNOW ? SNOW_C :
      type === MOUNTAIN ? ROCK_C : isWaterish(type) ? WATER_C : GRASS_C;
    const special = id => terrain[id] === WATER || terrain[id] === FOOD || id === dry;
    for (let id = 0; id < CELLS; id++) if (!special(id)) cls[id] = baseCls(terrain[id]);
    for (let id = 0; id < CELLS; id++) {
      if (!special(id)) continue;
      const x = tileX(id), y = tileY(id), votes = new Array(7).fill(0);
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (!inBounds(x + dx, y + dy)) continue;
        const o = tileId(x + dx, y + dy);
        if (!special(o) && cls[o] >= GRASS_C && cls[o] <= SNOW_C) votes[cls[o]]++;
      }
      let best = GRASS_C;
      for (let c = GRASS_C; c <= SNOW_C; c++) if (votes[c] > votes[best]) best = c;
      cls[id] = best;
    }
    const clsAt = (x, y, fallback) => (x < 0 || y < 0 || x >= GRID || y >= GRID ? fallback : cls[tileId(x, y)]);

    // 2. pixel ground with ragged bleeding between neighbouring classes
    const groundPx = (c, px, py) => {
      const p = PAL[c], n = vn(px, py, 9, c), r = hash(px, py, 7);
      let col = p.base[n < 0.36 ? 0 : n > 0.64 ? 2 : 1];
      if (c === DESERT_C && ((Math.floor(py * 0.5 + vn(px, py, 12, 3) * 11) % 5) === 0) && r < 0.7) col = p.dark;
      else if (c === SNOW_C && vn(px, py, 6, 5) > 0.74 && r < 0.35) col = p.dark;
      else if (c === ROCK_C && ((py + Math.floor(vn(px, py, 8, 4) * 6)) % 4 === 0) && r < 0.65) col = p.dark;
      else if (r < (c === SNOW_C ? 0.01 : 0.035)) col = p.dark;
      else if (r > (c === SNOW_C ? 0.99 : 0.98)) col = p.light;
      return col;
    };
    const waterPx = (tx, ty, px, py, flowX) => {
      const n = vn(px, py, 7, 2), p = PAL[WATER_C];
      let col = p.base[n < 0.4 ? 2 : n > 0.62 ? 0 : 1];
      const g = flowX ? hash(px >> 2, py, 9) : hash(px, py >> 2, 9);
      if (g > 0.93) col = p.light; else if (g < 0.05) col = p.dark;
      return col;
    };

    for (let ty = 0; ty < GRID; ty++) {
      for (let tx = 0; tx < GRID; tx++) {
        const own = cls[tileId(tx, ty)];
        const flowX = own === WATER_C && (clsAt(tx - 1, ty, own) === WATER_C || clsAt(tx + 1, ty, own) === WATER_C);
        for (let ly = 0; ly < TILE; ly++) {
          for (let lx = 0; lx < TILE; lx++) {
            const px = tx * TILE + lx, py = ty * TILE + ly;
            const sx = lx < 8 ? -1 : 1, sy = ly < 8 ? -1 : 1;
            const eh = lx < 8 ? lx : TILE - 1 - lx, ev = ly < 8 ? ly : TILE - 1 - ly;
            const cH = clsAt(tx + sx, ty, own), cV = clsAt(tx, ty + sy, own), cD = clsAt(tx + sx, ty + sy, own);
            let depth = vn(px, py, 3.2, 4) * 3.4 + hash(px, py, 5) * 0.9;
            if (own === WATER_C) depth *= 0.55;
            let from = own;
            if (cH > from && eh < depth * (cH === ROCK_C ? 0.7 : 1)) from = cH;
            if (cV > from && ev < depth * (cV === ROCK_C ? 0.7 : 1)) from = cV;
            if (cD > from && eh + ev < depth * 0.9 + 0.4) from = cD;
            let col;
            if (own === WATER_C) {
              if (from !== WATER_C) col = mix(groundPx(from, px, py), WET_SAND, 0.3);
              else {
                col = waterPx(tx, ty, px, py, flowX);
                const nearLand = (cH !== WATER_C && eh <= depth + 1.2) || (cV !== WATER_C && ev <= depth + 1.2);
                if (nearLand && hash(px, py, 11) > 0.45) col = mix(col, FOAM, 0.65);
              }
            } else col = groundPx(from, px, py);
            buf[py * SIZE + px] = col;
          }
        }
      }
    }

    // 3. how snowy / dry is the surrounding land (for frosted pines and dry-looking trees)
    const near = (x, y, c, r) => {
      let n = 0;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (clsAt(x + dx, y + dy, -1) === c) n++;
      return n;
    };

    // 4. decoration, row by row so lower things overlap higher ones
    for (let ty = 0; ty < GRID; ty++) {
      for (let tx = 0; tx < GRID; tx++) {
        const id = tileId(tx, ty), type = terrain[id], c = cls[id];
        const x0 = tx * TILE, y0 = ty * TILE;
        const r1 = hash(tx, ty, 21), r2 = hash(tx, ty, 22), r3 = hash(tx, ty, 23), r4 = hash(tx, ty, 24);

        if (type === MOUNTAIN) continue;
        if (type === BRIDGE) { drawBridge(tx, ty, x0, y0); continue; }
        if (special(id)) continue;
        if (type === RIVER) {
          if (r1 < 0.12) { const wx = x0 + 3 + ((r2 * 9) | 0), wy = y0 + 3 + ((r3 * 9) | 0); for (let i = 0; i < 4; i++) setPx(wx + i, wy + (i === 1 || i === 2 ? 0 : 1), PAL[0].light); }
          continue;
        }

        if (type === FOREST) {
          let around = 0;
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && clsAt(tx + dx, ty + dy, -1) === FOREST_C) around++;
          const snowy = near(tx, ty, SNOW_C, 3), arid = near(tx, ty, DESERT_C, 3);
          const kind = snowy >= 2 ? (snowy >= 5 ? "snowy" : "pine") : arid >= 3 ? "dry" : r4 < 0.3 ? "pine" : "oak";
          const spr = kind === "oak" || kind === "dry" ? OAK : PINE, w = spr[0].length;
          const place = (bx, by) => { darken(bx + (w >> 1), by + spr.length - 1, 4, 1, 0.78); blit(spr, TREE_PAL[kind], bx, by); };
          if (around >= 6) {
            place(x0 + 0 + ((r1 * 4) | 0), y0 + 0 + ((r2 * 3) | 0));
            place(x0 + 7 + ((r3 * 3) | 0), y0 + 5 + ((r4 * 3) | 0));
          } else if (around >= 3 || r1 < 0.8) {
            place(x0 + 2 + ((r1 * 5) | 0), y0 + 3 + ((r2 * 4) | 0));
            if (around >= 4 && r3 < 0.5) blit(BUSH, BUSH_PAL, x0 + 1 + ((r4 * 8) | 0), y0 + 12);
          } else blit(BUSH, BUSH_PAL, x0 + 4 + ((r2 * 6) | 0), y0 + 9 + ((r3 * 4) | 0));
          continue;
        }

        if (c === GRASS_C) {
          let forestSide = 0, riverSide = false;
          for (const [dx, dy] of MOVES) { const o = tt(tx + dx, ty + dy); if (o === FOREST) forestSide++; if (isWaterish(o)) riverSide = true; }
          if (forestSide && r1 < 0.22) blit(BUSH, BUSH_PAL, x0 + 2 + ((r2 * 9) | 0), y0 + 10 + ((r3 * 3) | 0));
          else if (riverSide && r1 < 0.4) { const rx = x0 + 2 + ((r2 * 11) | 0); for (let k = 0; k < 4; k++) setPx(rx, y0 + 11 + k, k === 0 ? hex("#8a6a3c") : hex("#4f8a3f")); }
          else if (r1 < 0.04) { const fx = x0 + 2 + ((r2 * 11) | 0), fy = y0 + 2 + ((r3 * 11) | 0); setPx(fx, fy, [hex("#fff3a6"), hex("#f7b2c8"), hex("#ffffff"), hex("#c9a7f0")][(r4 * 4) | 0]); setPx(fx, fy + 1, hex("#5e9a48")); }
          else if (r1 < 0.11) { const gx = x0 + 2 + ((r2 * 11) | 0), gy = y0 + 4 + ((r3 * 9) | 0); setPx(gx, gy, PAL[1].dark); setPx(gx, gy + 1, PAL[1].dark); setPx(gx + 2, gy + 1, PAL[1].dark); setPx(gx + 2, gy + 2, PAL[1].dark); }
          else if (r1 < 0.125) blit(ROCK, ROCK_PAL.grass, x0 + 4 + ((r2 * 6) | 0), y0 + 9 + ((r3 * 4) | 0));
        } else if (c === DESERT_C) {
          if (r1 < 0.045) blit(CACTUS, CACTUS_PAL, x0 + 4 + ((r2 * 6) | 0), y0 + 5 + ((r3 * 4) | 0));
          else if (r1 < 0.1) blit(SHRUB, SHRUB_PAL, x0 + 3 + ((r2 * 8) | 0), y0 + 8 + ((r3 * 5) | 0));
          else if (r1 < 0.14) blit(ROCK, ROCK_PAL.sand, x0 + 4 + ((r2 * 6) | 0), y0 + 9 + ((r3 * 4) | 0));
        } else if (c === SNOW_C) {
          if (r1 < 0.05) blit(ROCK, ROCK_PAL.snow, x0 + 4 + ((r2 * 6) | 0), y0 + 9 + ((r3 * 4) | 0));
          else if (r1 < 0.16) { const dx = x0 + 2 + ((r2 * 8) | 0), dy = y0 + 4 + ((r3 * 8) | 0); for (let i = 0; i < 5; i++) setPx(dx + i, dy + (i === 0 || i === 4 ? 1 : 0), PAL[5].dark); }
          else if (r1 < 0.2) setPx(x0 + 3 + ((r2 * 10) | 0), y0 + 3 + ((r3 * 10) | 0), hex("#bfe3f7"));
        } else if (c === MUD_C) {
          if (r1 < 0.16) { const wx = x0 + 3 + ((r2 * 7) | 0), wy = y0 + 4 + ((r3 * 7) | 0); for (let i = 0; i < 5; i++) { setPx(wx + i, wy, hex("#7a8a86")); if (i > 0 && i < 4) setPx(wx + i, wy + 1, hex("#6c7c79")); } setPx(wx + 1, wy, hex("#a3b0ab")); }
          else if (r1 < 0.26) { const rx = x0 + 2 + ((r2 * 11) | 0); for (let k = 0; k < 4; k++) setPx(rx, y0 + 10 + k, k === 0 ? hex("#6d4827") : hex("#4f7a3b")); }
        }
      }
    }

    // 4b. mountains are one height field, so touching tiles merge into a single, taller massif
    drawMountains();

    // 4c. grade: soften saturation toward the sage tones of the sprites and HUD so the ground sits behind them
    for (let i = 0; i < SIZE * SIZE; i++) {
      const c = buf[i];
      let r = c & 255, g = c >> 8 & 255, b = c >> 16 & 255;
      const l = 0.3 * r + 0.59 * g + 0.11 * b;
      r = r + (l - r) * 0.2 + 3; g = g + (l - g) * 0.2 + 3; b = b + (l - b) * 0.2;
      buf[i] = pack(Math.min(255, r) | 0, Math.min(255, g) | 0, Math.min(255, b) | 0);
    }

    // 5. waterholes, supply caches and a dried-up hole (their old sprites, with the old grass backdrop left out)
    const overlay = (name, x, y) => {
      const grid = PIXEL_GRIDS[name];
      if (!grid) return;
      for (let j = 0; j < TILE; j++) for (let i = 0; i < TILE; i++) {
        const ch = grid[j][i];
        if (ch === "g" || ch === "G") continue;
        const col = PIXEL_PALETTE[ch];
        if (col) setPx(x + i, y + j, hex(col));
      }
    };
    const raided = state.raidedWaters || new Set();
    for (let id = 0; id < CELLS; id++) {
      if (id === dry) { overlay("waterDry", tileX(id) * TILE, tileY(id) * TILE); continue; }
      if (terrain[id] === WATER) overlay(raided.has(id) ? "waterRaided" : state.minor[id] ? "spring" : "water", tileX(id) * TILE, tileY(id) * TILE);
      else if (terrain[id] === FOOD) overlay(state.minor[id] ? "berries" : "food", tileX(id) * TILE, tileY(id) * TILE);
    }

    cctx.putImageData(img, 0, 0);

    /* ---- helpers that need setPx/getPx ---- */
    function drawMountains() {
      const N = SIZE, N2 = N * N;
      const tm = (x, y) => (x < 0 || y < 0 || x >= GRID || y >= GRID ? 0 : (terrain[tileId(x, y)] === MOUNTAIN ? 1 : 0));
      if (!terrain.includes(MOUNTAIN)) return;
      // blob outline: bilinear blend of the tile mask, roughened with noise, so tiles round off and fuse together
      const inside = new Uint8Array(N2), d = new Float32Array(N2);
      for (let py = 0; py < N; py++) {
        const v = (py + 0.5) / TILE - 0.5, y0 = Math.floor(v), fy = v - y0;
        for (let px = 0; px < N; px++) {
          const u = (px + 0.5) / TILE - 0.5, x0 = Math.floor(u), fx = u - x0;
          const a = tm(x0, y0), b = tm(x0 + 1, y0), c = tm(x0, y0 + 1), e = tm(x0 + 1, y0 + 1);
          if (!(a | b | c | e)) continue;
          const m = a + (b - a) * fx + ((c - a) + (a - b - c + e) * fx) * fy;
          if (m + (vn(px, py, 4, 61) - 0.5) * 0.5 + (hash(px, py, 62) - 0.5) * 0.12 > 0.5) inside[py * N + px] = 1;
        }
      }
      // distance to the nearest outside pixel (two-pass chamfer): the further in, the higher the ground
      for (let i = 0; i < N2; i++) d[i] = inside[i] ? 999 : 0;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const i = y * N + x; if (!d[i]) continue;
        let m = d[i];
        if (x > 0) m = Math.min(m, d[i - 1] + 1);
        if (y > 0) { m = Math.min(m, d[i - N] + 1); if (x > 0) m = Math.min(m, d[i - N - 1] + 1.41); if (x < N - 1) m = Math.min(m, d[i - N + 1] + 1.41); }
        d[i] = m;
      }
      for (let y = N - 1; y >= 0; y--) for (let x = N - 1; x >= 0; x--) {
        const i = y * N + x; if (!d[i]) continue;
        let m = d[i];
        if (x < N - 1) m = Math.min(m, d[i + 1] + 1);
        if (y < N - 1) { m = Math.min(m, d[i + N] + 1); if (x < N - 1) m = Math.min(m, d[i + N + 1] + 1.41); if (x > 0) m = Math.min(m, d[i + N - 1] + 1.41); }
        d[i] = m;
      }
      // height: distance plus ridged noise, so interiors rise into peaks and ridge lines
      const H = new Float32Array(N2);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const i = y * N + x; if (!inside[i]) continue;
        const ridge = 1 - Math.abs(2 * vn(x, y, 6, 63) - 1);
        H[i] = Math.min(15, d[i] + 2.4 * ridge * Math.min(1, d[i] / 2.5));
      }
      const hAt = (x, y) => (x < 0 || y < 0 || x >= N || y >= N ? 0 : H[y * N + x]);
      const rock = ["#363b46", "#4a505d", "#646b79", "#7f8696", "#9ba2b0"].map(hex);
      const snow = ["#9fb0c6", "#c0cfe0", "#dfe8f2", "#f1f6fb", "#ffffff"].map(hex);
      const face = [hex("#3a404c"), hex("#454c59")];
      // painter's algorithm, back to front: every pixel is lifted by its height and its column filled down to the ground
      for (let y = 0; y < N; y++) {
        for (let x = 0; x < N; x++) {
          const i = y * N + x; if (!inside[i]) continue;
          const h = H[i], lift = Math.round(h * 1.5);
          const gx = hAt(x + 2, y) - hAt(x - 2, y), gy = hAt(x, y + 2) - hAt(x, y - 2);
          const s = 0.5 + 0.06 * gx + 0.04 * gy + (hash(x, y, 64) - 0.5) * 0.05;
          const tone = Math.max(0, Math.min(4, Math.floor(s * 5)));
          const capped = h > 7 + (vn(x, y, 7, 65) - 0.5) * 3;
          const top = capped ? snow[tone] : rock[tone];
          const southEdge = y + 1 >= N || !inside[i + N];
          for (let k = lift; k >= 0; k--) {
            const yy = y - k;
            if (yy < 0) break;
            let col = top;
            if (k < lift && southEdge && k >= 0) col = face[(hash(x, y - k, 66) < 0.3 ? 1 : 0)];
            else if (k < lift) col = rock[Math.max(0, tone - 1)];
            if (k === lift || southEdge || (k < lift)) setPx(x, yy, col);
          }
        }
      }
    }

    function drawBridge(tx, ty, x0, y0) {
      const vertical = isWaterish(tt(tx - 1, ty)) || isWaterish(tt(tx + 1, ty)) || (tt(tx - 1, ty) === -1);
      const plankA = hex("#a8794a"), plankB = hex("#8d6238"), rail = hex("#4b2f17"), post = hex("#6d4827");
      for (let along = 0; along < TILE; along++) {
        for (let across = 2; across < TILE - 2; across++) {
          const rim = across === 2 || across === TILE - 3;
          const col = rim ? rail : (along % 4 === 3 ? plankB : (hash(along, across, 41) < 0.1 ? plankB : plankA));
          const x = vertical ? x0 + across : x0 + along, y = vertical ? y0 + along : y0 + across;
          setPx(x, y, col);
        }
      }
      for (const along of [0, TILE - 1]) for (const across of [2, TILE - 3]) setPx(vertical ? x0 + across : x0 + along, vertical ? y0 + along : y0 + across, post);
    }
  }

  function draw(g) {
    const raid = state.raidedWaters ? state.raidedWaters.size : 0;
    const key = WX.dry + "|" + raid;
    if (state.terrain !== lastTerrain || key !== lastKey) {
      lastTerrain = state.terrain;
      lastKey = key;
      bake(state.terrain);
    }
    g.drawImage(cache, 0, 0);
  }

  return { draw, cache };
})();