"use strict";

/* BACKDROP: subtle animated pixel-art reserve surroundings behind the in-game map.
   Matches TerrainArt + SPRITES pixel styling, graded ~65% brightness so the
   centered 51x51 playable reserve canvas remains the clear focal anchor. */
(() => {
  const host = document.getElementById("gameBackdrop");
  if (!host) return;

  const LOW_FX =
    new URLSearchParams(location.search).has("lowfx") ||
    (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  host.innerHTML =
    '<canvas class="bd-canvas" width="480" height="270" aria-hidden="true"></canvas>' +
    '<div class="bd-vignette" aria-hidden="true"></div>';

  function initBackdrop() {
    if (typeof SPRITES === "undefined" || typeof PIXEL_PALETTE === "undefined") return;

    const canvas = host.querySelector("canvas.bd-canvas");
    if (!canvas) return;

    const T = 16, COLS = 30, ROWS = 17, W = COLS * T, H = 270;
    const staticBuf = document.createElement("canvas");
    staticBuf.width = W;
    staticBuf.height = H;
    const sctx = staticBuf.getContext("2d");

    /* ---- Deterministic hash & value noise (same math as terrain-art.js) ---- */
    const SEED = 8317;
    const hash = (x, y, s = 0) => {
      let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul((SEED + s) | 0, 1442695041);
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

    const pack = (r, g, b) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
    const hex = h => { const n = parseInt(h.slice(1), 16); return pack(n >> 16 & 255, n >> 8 & 255, n & 255); };
    const mul = (c, k) => pack(Math.min(255, (c & 255) * k) | 0, Math.min(255, (c >> 8 & 255) * k) | 0, Math.min(255, (c >> 16 & 255) * k) | 0);
    const mix = (a, b, t) => pack(
      ((a & 255) + ((b & 255) - (a & 255)) * t) | 0,
      ((a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t) | 0,
      ((a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t) | 0);

    const WATER_C = 0, GRASS_C = 1, MUD_C = 2, DESERT_C = 3, FOREST_C = 4, SNOW_C = 5, ROCK_C = 6;
    const PAL = [
      { base: ["#3f9bd0", "#3a92c8", "#348ac0"].map(hex), dark: hex("#2f7fb5"), light: hex("#7cc4e8") },
      { base: ["#95bb6b", "#8db564", "#9cc274"].map(hex), dark: hex("#7ea85a"), light: hex("#b1d386") },
      { base: ["#8d6f4c", "#856744", "#957854"].map(hex), dark: hex("#6c5136"), light: hex("#a58a62") },
      { base: ["#e3c57b", "#dcbd71", "#ebd08a"].map(hex), dark: hex("#c9a95d"), light: hex("#f3dea0") },
      { base: ["#6a9558", "#628d50", "#729f60"].map(hex), dark: hex("#527c46"), light: hex("#86b46c") },
      { base: ["#eef4fa", "#e7eff7", "#f6fafe"].map(hex), dark: hex("#cddbea"), light: hex("#ffffff") },
      { base: ["#6d7482", "#646b79", "#767d8c"].map(hex), dark: hex("#4a505d"), light: hex("#8a91a0") }
    ];
    const WET_SAND = hex("#bfb48a"), FOAM = hex("#d4eefa");

    /* Mini decoration sprites (identical to terrain-art.js) */
    const OAK = ["...ooo...", "..oOOOo..", ".oOOLOOo.", "oOOLLOOOo", "oOOOOOOOo", "oOOOOOOdo", ".ooOOOdo.", "..odOdo..", "...oTo...", "...oTo..."];
    const PINE = ["...o...", "..opo..", "..oSo..", ".opSpo.", "..ppd..", ".opSpdo", ".oppdpo", "opSpppd", "oppppdd", "..oTo.."];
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

    /* 30x17 outer-reserve terrain layout (details live along left/right wings + edges) */
    const grid = new Array(COLS * ROWS).fill(OPEN);
    const setT = (x, y, t) => { if (x >= 0 && y >= 0 && x < COLS && y < ROWS) grid[y * COLS + x] = t; };
    const getT = (x, y) => (x < 0 || y < 0 || x >= COLS || y >= ROWS ? -1 : grid[y * COLS + x]);

    // NW snow + mountain massif (cols 0..4, rows 0..3)
    for (let y = 0; y <= 3; y++) for (let x = 0; x <= 4 - Math.floor(y * 0.6); x++) setT(x, y, SNOW);
    [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2]].forEach(([x, y]) => setT(x, y, MOUNTAIN));

    // NE desert fringe (cols 25..29, rows 0..3)
    for (let y = 0; y <= 3; y++) for (let x = 25 + Math.floor(y * 0.5); x < COLS; x++) setT(x, y, DESERT);

    // SE rocky ridge (cols 27..29, rows 14..16)
    [[28, 14], [29, 14], [27, 15], [28, 15], [29, 15], [27, 16], [28, 16], [29, 16]].forEach(([x, y]) => setT(x, y, MOUNTAIN));

    // Outer forest groves framing left wing, right wing, and SW/SE corners
    const forestTiles = [
      // Left-north forest
      [0, 4], [1, 4], [2, 4], [3, 4],
      [0, 5], [1, 5], [2, 5],
      [0, 6], [1, 6],
      // Left-south forest
      [0, 11], [1, 11], [2, 11],
      [0, 12], [1, 12],
      [0, 13], [1, 13], [2, 13],
      [0, 14], [1, 14], [2, 14], [3, 14], [4, 14],
      [0, 15], [1, 15], [2, 15], [3, 15], [4, 15], [5, 15],
      [0, 16], [1, 16], [2, 16], [3, 16], [4, 16],
      // Right-mid & right-south forest
      [28, 5], [29, 5],
      [27, 6], [28, 6], [29, 6],
      [28, 7], [29, 7],
      [27, 11], [28, 11], [29, 11],
      [27, 12], [28, 12], [29, 12],
      [25, 14], [26, 14],
      [24, 15], [25, 15], [26, 15],
      [24, 16], [25, 16], [26, 16]
    ];
    forestTiles.forEach(([x, y]) => setT(x, y, FOREST));

    // Winding outer patrol tracks (mud tiles) on left and right wings
    const leftTrack = [
      [4, 0], [4, 1], [4, 2], [4, 3], [4, 4], [4, 5], [4, 6],
      [5, 6], [5, 7], [5, 8], [5, 9], [5, 10], [5, 11], [5, 12],
      [4, 12], [4, 13], [3, 13], [2, 15], [2, 16]
    ];
    const rightTrack = [
      [26, 0], [26, 1], [25, 1], [25, 2], [25, 3], [25, 4], [25, 5],
      [25, 6], [26, 6], [26, 7], [26, 8], [26, 9], [26, 10], [26, 11],
      [25, 11], [25, 12], [25, 13], [24, 13], [24, 14], [23, 15], [23, 16]
    ];
    [...leftTrack, ...rightTrack].forEach(([x, y]) => {
      if (getT(x, y) === OPEN) setT(x, y, MUD);
    });

    // Subtle river stream tucked in far bottom-left & top-right edge corners
    [[6, 15], [6, 16], [7, 16], [22, 0], [23, 0], [23, 1]].forEach(([x, y]) => setT(x, y, RIVER));

    // Two stepped waterholes + one supply cache on the outer wings
    const waters = [[3, 12], [27, 3]];
    const foods = [[27, 10]];
    waters.forEach(([x, y]) => setT(x, y, WATER));
    foods.forEach(([x, y]) => setT(x, y, FOOD));

    /* Bake terrain into staticBuf using TerrainArt's exact pixel-bleed + chamfer pipeline */
    const img = sctx.createImageData(W, H);
    const buf = new Uint32Array(img.data.buffer);
    const setPx = (x, y, c) => { if (x >= 0 && y >= 0 && x < W && y < H) buf[y * W + x] = c; };
    const getPx = (x, y) => (x >= 0 && y >= 0 && x < W && y < H ? buf[y * W + x] : 0);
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

    const isWaterish = t => t === RIVER || t === BRIDGE;
    const baseCls = t =>
      t === MUD ? MUD_C : t === DESERT ? DESERT_C : t === FOREST ? FOREST_C : t === SNOW ? SNOW_C :
      t === MOUNTAIN ? ROCK_C : isWaterish(t) ? WATER_C : GRASS_C;
    const cls = new Array(COLS * ROWS).fill(GRASS_C);
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const t = getT(x, y);
      if (t !== WATER && t !== FOOD) cls[y * COLS + x] = baseCls(t);
    }
    const clsAt = (x, y, fb) => (x < 0 || y < 0 || x >= COLS || y >= ROWS ? fb : cls[y * COLS + x]);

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
    const waterPx = (px, py) => {
      const n = vn(px, py, 7, 2), p = PAL[WATER_C];
      let col = p.base[n < 0.4 ? 2 : n > 0.62 ? 0 : 1];
      const g = hash(px, py >> 2, 9);
      if (g > 0.93) col = p.light; else if (g < 0.05) col = p.dark;
      return col;
    };

    for (let py = 0; py < H; py++) {
      const ty = Math.floor(py / T), ly = py % T;
      for (let px = 0; px < W; px++) {
        const tx = Math.floor(px / T), lx = px % T;
        const own = cls[ty * COLS + tx];
        const sx = lx < 8 ? -1 : 1, sy = ly < 8 ? -1 : 1;
        const eh = lx < 8 ? lx : T - 1 - lx, ev = ly < 8 ? ly : T - 1 - ly;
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
            col = waterPx(px, py);
            const nearLand = (cH !== WATER_C && eh <= depth + 1.2) || (cV !== WATER_C && ev <= depth + 1.2);
            if (nearLand && hash(px, py, 11) > 0.45) col = mix(col, FOAM, 0.65);
          }
        } else col = groundPx(from, px, py);
        buf[py * W + px] = col;
      }
    }

    const near = (x, y, c, r) => {
      let n = 0;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (clsAt(x + dx, y + dy, -1) === c) n++;
      return n;
    };

    // Decorations
    for (let ty = 0; ty < ROWS; ty++) {
      for (let tx = 0; tx < COLS; tx++) {
        const type = getT(tx, ty), c = cls[ty * COLS + tx];
        const x0 = tx * T, y0 = ty * T;
        if (y0 >= H) continue;
        const r1 = hash(tx, ty, 21), r2 = hash(tx, ty, 22), r3 = hash(tx, ty, 23), r4 = hash(tx, ty, 24);
        if (type === MOUNTAIN || type === WATER || type === FOOD) continue;
        if (type === RIVER) {
          if (r1 < 0.16) {
            const wx = x0 + 3 + ((r2 * 8) | 0), wy = y0 + 3 + ((r3 * 8) | 0);
            for (let i = 0; i < 4; i++) setPx(wx + i, wy + (i === 1 || i === 2 ? 0 : 1), PAL[0].light);
          }
          continue;
        }
        if (type === FOREST) {
          let around = 0;
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && clsAt(tx + dx, ty + dy, -1) === FOREST_C) around++;
          const snowy = near(tx, ty, SNOW_C, 3), arid = near(tx, ty, DESERT_C, 3);
          const kind = snowy >= 2 ? (snowy >= 5 ? "snowy" : "pine") : arid >= 3 ? "dry" : r4 < 0.35 ? "pine" : "oak";
          const spr = kind === "oak" || kind === "dry" ? OAK : PINE, w = spr[0].length;
          const place = (bx, by) => { darken(bx + (w >> 1), by + spr.length - 1, 4, 1, 0.78); blit(spr, TREE_PAL[kind], bx, by); };
          if (around >= 5) {
            place(x0 + ((r1 * 4) | 0), y0 + ((r2 * 3) | 0));
            place(x0 + 7 + ((r3 * 3) | 0), y0 + 5 + ((r4 * 3) | 0));
          } else if (around >= 2 || r1 < 0.85) {
            place(x0 + 2 + ((r1 * 5) | 0), y0 + 3 + ((r2 * 4) | 0));
          } else {
            blit(BUSH, BUSH_PAL, x0 + 4 + ((r2 * 6) | 0), y0 + 9 + ((r3 * 4) | 0));
          }
          continue;
        }
        if (c === GRASS_C) {
          if (r1 < 0.07) {
            const fx = x0 + 2 + ((r2 * 11) | 0), fy = y0 + 2 + ((r3 * 11) | 0);
            setPx(fx, fy, [hex("#fff3a6"), hex("#f7b2c8"), hex("#ffffff"), hex("#c9a7f0")][(r4 * 4) | 0]);
            setPx(fx, fy + 1, hex("#5e9a48"));
          } else if (r1 < 0.18) {
            const gx = x0 + 2 + ((r2 * 11) | 0), gy = y0 + 4 + ((r3 * 9) | 0);
            setPx(gx, gy, PAL[1].dark); setPx(gx, gy + 1, PAL[1].dark);
          } else if (r1 < 0.21) {
            blit(ROCK, ROCK_PAL.grass, x0 + 4 + ((r2 * 6) | 0), y0 + 9 + ((r3 * 4) | 0));
          }
        } else if (c === DESERT_C) {
          if (r1 < 0.14) blit(CACTUS, CACTUS_PAL, x0 + 4 + ((r2 * 6) | 0), y0 + 5 + ((r3 * 4) | 0));
          else if (r1 < 0.24) blit(SHRUB, SHRUB_PAL, x0 + 3 + ((r2 * 8) | 0), y0 + 8 + ((r3 * 5) | 0));
          else if (r1 < 0.30) blit(ROCK, ROCK_PAL.sand, x0 + 4 + ((r2 * 6) | 0), y0 + 9 + ((r3 * 4) | 0));
        } else if (c === SNOW_C) {
          if (r1 < 0.16) blit(ROCK, ROCK_PAL.snow, x0 + 4 + ((r2 * 6) | 0), y0 + 9 + ((r3 * 4) | 0));
        } else if (c === MUD_C && r1 < 0.35) {
          const rx = x0 + 2 + ((r2 * 11) | 0);
          for (let k = 0; k < 3; k++) setPx(rx, y0 + 10 + k, hex("#6d4827"));
        }
      }
    }

    // 2.5D Chamfered Mountains (exact algorithm from terrain-art.js)
    {
      const N = W, M = H, NM = N * M;
      const tm = (x, y) => (x < 0 || y < 0 || x >= COLS || y >= ROWS ? 0 : (getT(x, y) === MOUNTAIN ? 1 : 0));
      const inside = new Uint8Array(NM), d = new Float32Array(NM);
      for (let py = 0; py < M; py++) {
        const v = (py + 0.5) / T - 0.5, y0 = Math.floor(v), fy = v - y0;
        for (let px = 0; px < N; px++) {
          const u = (px + 0.5) / T - 0.5, x0 = Math.floor(u), fx = u - x0;
          const a = tm(x0, y0), b = tm(x0 + 1, y0), c = tm(x0, y0 + 1), e = tm(x0 + 1, y0 + 1);
          if (!(a | b | c | e)) continue;
          const m = a + (b - a) * fx + ((c - a) + (a - b - c + e) * fx) * fy;
          if (m + (vn(px, py, 4, 61) - 0.5) * 0.5 + (hash(px, py, 62) - 0.5) * 0.12 > 0.5) inside[py * N + px] = 1;
        }
      }
      for (let i = 0; i < NM; i++) d[i] = inside[i] ? 999 : 0;
      for (let y = 0; y < M; y++) for (let x = 0; x < N; x++) {
        const i = y * N + x; if (!d[i]) continue;
        let m = d[i];
        if (x > 0) m = Math.min(m, d[i - 1] + 1);
        if (y > 0) { m = Math.min(m, d[i - N] + 1); if (x > 0) m = Math.min(m, d[i - N - 1] + 1.41); if (x < N - 1) m = Math.min(m, d[i - N + 1] + 1.41); }
        d[i] = m;
      }
      for (let y = M - 1; y >= 0; y--) for (let x = N - 1; x >= 0; x--) {
        const i = y * N + x; if (!d[i]) continue;
        let m = d[i];
        if (x < N - 1) m = Math.min(m, d[i + 1] + 1);
        if (y < M - 1) { m = Math.min(m, d[i + N] + 1); if (x < N - 1) m = Math.min(m, d[i + N + 1] + 1.41); if (x > 0) m = Math.min(m, d[i + N - 1] + 1.41); }
        d[i] = m;
      }
      const MH = new Float32Array(NM);
      for (let y = 0; y < M; y++) for (let x = 0; x < N; x++) {
        const i = y * N + x; if (!inside[i]) continue;
        const ridge = 1 - Math.abs(2 * vn(x, y, 6, 63) - 1);
        MH[i] = Math.min(15, d[i] + 2.4 * ridge * Math.min(1, d[i] / 2.5));
      }
      const hAt = (x, y) => (x < 0 || y < 0 || x >= N || y >= M ? 0 : MH[y * N + x]);
      const rock = ["#363b46", "#4a505d", "#646b79", "#7f8696", "#9ba2b0"].map(hex);
      const snow = ["#9fb0c6", "#c0cfe0", "#dfe8f2", "#f1f6fb", "#ffffff"].map(hex);
      const face = [hex("#3a404c"), hex("#454c59")];
      for (let y = 0; y < M; y++) {
        for (let x = 0; x < N; x++) {
          const i = y * N + x; if (!inside[i]) continue;
          const h = MH[i], lift = Math.round(h * 1.5);
          const gx = hAt(x + 2, y) - hAt(x - 2, y), gy = hAt(x, y + 2) - hAt(x, y - 2);
          const s = 0.5 + 0.06 * gx + 0.04 * gy + (hash(x, y, 64) - 0.5) * 0.05;
          const tone = Math.max(0, Math.min(4, Math.floor(s * 5)));
          const capped = h > 7 + (vn(x, y, 7, 65) - 0.5) * 3;
          const top = capped ? snow[tone] : rock[tone];
          const southEdge = y + 1 >= M || !inside[i + N];
          for (let k = lift; k >= 0; k--) {
            const yy = y - k;
            if (yy < 0) break;
            let col = top;
            if (k < lift && southEdge) col = face[hash(x, y - k, 66) < 0.3 ? 1 : 0];
            else if (k < lift) col = rock[Math.max(0, tone - 1)];
            setPx(x, yy, col);
          }
        }
      }
    }

    // Overlay waterholes & supply cache before backdrop dimming
    const overlay = (name, x, y) => {
      const g = PIXEL_GRIDS[name];
      if (!g) return;
      for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) {
        const ch = g[j][i];
        if (ch === "g" || ch === "G") continue;
        const col = PIXEL_PALETTE[ch];
        if (col) setPx(x + i, y + j, hex(col));
      }
    };
    waters.forEach(([x, y]) => overlay("water", x * T, y * T));
    foods.forEach(([x, y]) => overlay("food", x * T, y * T));

    // Grade to deep sage exterior (~62% brightness) so the centered 51x51 map pops clearly
    for (let i = 0; i < W * H; i++) {
      const c = buf[i];
      let r = c & 255, g = c >> 8 & 255, b = c >> 16 & 255;
      const l = 0.3 * r + 0.59 * g + 0.11 * b;
      r = (r + (l - r) * 0.28) * 0.60 + 2;
      g = (g + (l - g) * 0.28) * 0.64 + 5;
      b = (b + (l - b) * 0.28) * 0.60 + 3;
      buf[i] = pack(Math.min(255, r) | 0, Math.min(255, g) | 0, Math.min(255, b) | 0);
    }

    sctx.putImageData(img, 0, 0);

    // Subtle exterior reserve outposts on left/right wings (rendered softly at 78% alpha)
    sctx.save();
    sctx.globalAlpha = 0.78;
    [
      [2, 6, "post"],
      [3, 9, "drone_base"],
      [27, 8, "watch"]
    ].forEach(([x, y, spr]) => SPRITES.draw(sctx, spr, x * T, y * T, T));
    sctx.restore();

    /* ---- Patrolling perimeter paths (left and right wings) ---- */
    const samplePts = (pts, u) => {
      const n = pts.length - 1;
      const f = (((u % 1) + 1) % 1) * n;
      const i = Math.min(n - 1, Math.floor(f));
      const t = f - i;
      return [
        pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t,
        pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t
      ];
    };
    const leftRoute = [[4.5, -0.8], [4.5, 6.2], [5.5, 8.8], [5.5, 12.2], [3.5, 13.8], [2.5, 17.5]];
    const rightRoute = [[26.2, 17.5], [25.5, 12.8], [26.5, 9.2], [26.2, 5.5], [25.5, 2.0], [26.5, -0.8]];

    function drawFrame(tSec) {
      const g = canvas.getContext("2d");
      g.imageSmoothingEnabled = false;
      g.drawImage(staticBuf, 0, 0);

      // Gentle waterhole shimmer pixels
      waters.forEach(([wx, wy], idx) => {
        const phase = (tSec * 0.55 + idx * 0.45) % 1;
        g.fillStyle = `rgba(148, 210, 236, ${Math.max(0, 0.40 - phase * 0.40).toFixed(2)})`;
        const rad = 2 + Math.floor(phase * 4);
        g.fillRect(wx * T + 8 - rad, wy * T + 8 - 1, rad * 2, 1);
      });

      // Patrolling rangers near the outer posts
      const rSpr1 = Math.floor(tSec * 4) % 2 ? "rangerA" : "rangerB";
      const rSpr2 = Math.floor(tSec * 4 + 1) % 2 ? "rangerA" : "rangerB";
      g.save();
      g.globalAlpha = 0.80;
      SPRITES.draw(g, rSpr1, Math.round((2.6 + Math.sin(tSec * 0.8) * 0.7) * T), Math.round((7.2 + Math.cos(tSec * 0.6) * 0.4) * T), T);
      SPRITES.draw(g, rSpr2, Math.round((26.8 + Math.cos(tSec * 0.7) * 0.6) * T), Math.round((9.1 + Math.sin(tSec * 0.55) * 0.5) * T), T);

      // Perimeter patrol jeeps (truck sprite) along the left & right tracks
      const [lx, ly] = samplePts(leftRoute, tSec * 0.042);
      SPRITES.draw(g, "truck", Math.round(lx * T - T / 2), Math.round(ly * T - T / 2), T);

      const [rx, ry] = samplePts(rightRoute, tSec * 0.036 + 0.45);
      SPRITES.draw(g, "truck", Math.round(rx * T - T / 2), Math.round(ry * T - T / 2), T);

      // Small outer surveillance drone hovering gently above its left-wing pad
      const drX = Math.round((3.4 + Math.sin(tSec * 0.75) * 1.1) * T);
      const drY = Math.round((8.7 + Math.cos(tSec * 0.9) * 0.6) * T);
      g.fillStyle = "rgba(0, 0, 0, 0.20)";
      g.fillRect(drX + 4, drY + 12, 8, 2);
      SPRITES.draw(g, "drone_small", drX, drY, T);
      g.restore();

      // Tiny pixel egrets gliding slowly on the outer wings
      [
        { x0: 1.5, y0: 3.5, dx: 3.2, dy: 5.5, speed: 0.055, off: 0.1 },
        { x0: 27.5, y0: 12.0, dx: -2.4, dy: -6.2, speed: 0.048, off: 0.6 }
      ].forEach((b, i) => {
        const u = (tSec * b.speed + b.off) % 1;
        const bx = Math.round((b.x0 + b.dx * u) * T);
        const by = Math.round((b.y0 + b.dy * u) * T);
        const flap = Math.floor(tSec * 6 + i) % 2;
        g.fillStyle = "rgba(226, 232, 240, 0.72)";
        g.fillRect(bx, by, 2, 1);
        g.fillRect(bx - 1, by - (flap ? 1 : 0), 1, 1);
        g.fillRect(bx + 2, by - (flap ? 1 : 0), 1, 1);
      });

      // Soft drifting pixel cloud shadows
      g.fillStyle = "rgba(6, 12, 9, 0.16)";
      const c1 = ((tSec * 6.5) % (W + 150)) - 150;
      g.fillRect(Math.round(c1), 24, 120, 34);
      g.fillRect(Math.round(c1) + 22, 14, 76, 54);
      const c2 = ((tSec * 4.8 + 200) % (W + 170)) - 170;
      g.fillRect(Math.round(c2), 198, 136, 36);
      g.fillRect(Math.round(c2) + 26, 186, 84, 58);

      // Subtle firefly motes in the outer woods
      [
        [28, 78, 0.8, 0], [54, 214, 1.0, 2],
        [434, 88, 0.9, 1], [446, 204, 1.1, 3]
      ].forEach(([fx, fy, sp, off]) => {
        const alpha = 0.22 + 0.45 * (0.5 + 0.5 * Math.sin(tSec * sp * 2 + off));
        g.fillStyle = `rgba(254, 240, 138, ${alpha.toFixed(2)})`;
        g.fillRect(Math.round(fx + Math.sin(tSec * sp + off) * 4), Math.round(fy + Math.cos(tSec * sp + off) * 3), 2, 2);
      });
    }

    drawFrame(0);
    if (LOW_FX) {
      host.classList.add("paused");
      return;
    }

    const gameEl = document.getElementById("game");
    let paused = document.hidden || (gameEl ? gameEl.hidden : false);
    const syncPaused = () => {
      paused = document.hidden || (gameEl ? gameEl.hidden : false);
      host.classList.toggle("paused", paused);
    };
    document.addEventListener("visibilitychange", syncPaused);
    if (gameEl) {
      new MutationObserver(syncPaused).observe(gameEl, { attributes: true, attributeFilter: ["hidden"] });
    }
    syncPaused();

    let last = 0;
    function tick(now) {
      requestAnimationFrame(tick);
      if (paused) return;
      if (now - last < (state.phase === "run" ? 100 : 40)) return; // ~25 fps ambient wing detail, ~10 fps while a day runs
      last = now;
      drawFrame(now / 1000);
    }
    requestAnimationFrame(tick);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initBackdrop);
  } else {
    requestAnimationFrame(initBackdrop);
  }
})();