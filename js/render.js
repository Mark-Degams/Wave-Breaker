"use strict";

const canvas = $("canvas");
const BASE_PX = GRID * TILE;
canvas.width = canvas.height = BASE_PX; // Native 1:1 pixel art resolution (scaled crisply via CSS image-rendering: pixelated)
const ctx = canvas.getContext("2d");

const COLORS = {
  spawn: "#2a9d8f",
  route: "#d97706",
  ink: "#1e242b"
};

const UNIT_META = {
  post:   { label: "Patrol Post",  color: "#2b6cb0", info: "Balanced 4-tile radius." },
  watch:  { label: "Lookout",      color: "#2a9d8f", info: "Wide 6-tile scan. Max 3." },
  cannon: { label: "Net Launcher", color: "#d97706", info: "Forward capture strip." },
  sniper: { label: "Drone",        color: "#1f2937", info: "Tracks highest-evasion." },
  wall:   { label: "Fence Line",   color: "#718096", info: "Delays poachers." }
};

/* ===== Fullscreen Scrollable / Zoomable Camera Controller ===== */
const cam = { zoom: 1.5, min: 0.75, max: 3.5, dragging: false, moved: false, sx: 0, sy: 0, sl: 0, st: 0 };

function applyZoom(newZoom, pivotClientX, pivotClientY) {
  const vp = $("viewport");
  if (!vp) return;
  const oldZoom = cam.zoom;
  cam.zoom = Math.min(cam.max, Math.max(cam.min, newZoom));
  const size = Math.round(BASE_PX * cam.zoom);

  const rect = vp.getBoundingClientRect();
  const px = (pivotClientX !== undefined ? pivotClientX - rect.left : rect.width / 2) + vp.scrollLeft;
  const py = (pivotClientY !== undefined ? pivotClientY - rect.top : rect.height / 2) + vp.scrollTop;
  const ratio = cam.zoom / oldZoom;

  canvas.style.width = size + "px";
  canvas.style.height = size + "px";

  if (oldZoom !== cam.zoom) {
    vp.scrollLeft = px * ratio - (pivotClientX !== undefined ? pivotClientX - rect.left : rect.width / 2);
    vp.scrollTop  = py * ratio - (pivotClientY !== undefined ? pivotClientY - rect.top : rect.height / 2);
  }
}

function centerOnTile(tx, ty) {
  const vp = $("viewport");
  if (!vp) return;
  const cRect = canvas.getBoundingClientRect();
  const vRect = vp.getBoundingClientRect();
  const targetX = (cRect.left - vRect.left + vp.scrollLeft) + (tx / GRID) * cRect.width;
  const targetY = (cRect.top  - vRect.top  + vp.scrollTop)  + (ty / GRID) * cRect.height;
  vp.scrollTo({ left: targetX - vRect.width / 2, top: targetY - vRect.height / 2, behavior: "smooth" });
}

function fitMapToScreen() {
  const vp = $("viewport");
  if (!vp) return;
  const padW = Math.max(320, window.innerWidth - 160);
  const padH = Math.max(320, window.innerHeight - 210);
  const fit = Math.min(padW / BASE_PX, padH / BASE_PX);
  applyZoom(Math.max(cam.min, Math.min(1.6, fit)));
  setTimeout(() => centerOnTile(GRID / 2, GRID / 2), 20);
}

function initCameraControls() {
  const vp = $("viewport");
  if (!vp) return;

  applyZoom(cam.zoom);

  vp.addEventListener("mousedown", e => {
    if (e.button !== 0 && e.button !== 1 && e.button !== 2) return;
    cam.dragging = true;
    cam.moved = false;
    cam.sx = e.clientX;
    cam.sy = e.clientY;
    cam.sl = vp.scrollLeft;
    cam.st = vp.scrollTop;
  });

  window.addEventListener("mousemove", e => {
    if (!cam.dragging) return;
    const dx = e.clientX - cam.sx, dy = e.clientY - cam.sy;
    if (!cam.moved && Math.hypot(dx, dy) > 6) {
      cam.moved = true;
      vp.classList.add("panning");
    }
    if (cam.moved) {
      vp.scrollLeft = cam.sl - dx;
      vp.scrollTop  = cam.st - dy;
    }
  });

  window.addEventListener("mouseup", () => {
    if (!cam.dragging) return;
    cam.dragging = false;
    vp.classList.remove("panning");
  });

  canvas.addEventListener("click", e => {
    if (cam.moved) {
      e.stopImmediatePropagation();
      e.preventDefault();
      cam.moved = false;
    }
  }, true);

  vp.addEventListener("wheel", e => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.14 : 1 / 1.14;
    applyZoom(cam.zoom * factor, e.clientX, e.clientY);
  }, { passive: false });

  window.addEventListener("keydown", e => {
    if (state.phase === "home") return;
    const step = 48;
    if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") vp.scrollTop -= step;
    else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") vp.scrollTop += step;
    else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") vp.scrollLeft -= step;
    else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") vp.scrollLeft += step;
    else if (e.key === "+" || e.key === "=") applyZoom(cam.zoom * 1.15);
    else if (e.key === "-") applyZoom(cam.zoom / 1.15);
  });

  const zin = $("zoomInBtn"), zout = $("zoomOutBtn"), cspawn = $("centerSpawnBtn"), reset = $("resetViewBtn");
  if (zin) zin.onclick = () => applyZoom(cam.zoom * 1.2);
  if (zout) zout.onclick = () => applyZoom(cam.zoom / 1.2);
  if (reset) reset.onclick = fitMapToScreen;
  if (cspawn) cspawn.onclick = () => {
    if (state.spawns && state.spawns.length) {
      const [rx, ry] = spawnInfo(Math.min(state.wave, MAX_WAVES - 1)).region;
      centerOnTile(rx + REGION_SIZE / 2, ry + REGION_SIZE / 2);
    }
  };

  const legBtn = $("legendToggle"), leg = $("legend");
  if (legBtn && leg) legBtn.onclick = () => { leg.hidden = !leg.hidden; };

  const fsBtn = $("fullscreenBtn");
  if (fsBtn) {
    fsBtn.onclick = () => {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
      else document.exitFullscreen?.().catch(() => {});
    };
  }
}

const tileCenter = id => [tileX(id) * TILE + TILE / 2, tileY(id) * TILE + TILE / 2];

function strokePath(path, color, width, dash) {
  if (!path || !path.length) return;
  ctx.beginPath();
  path.forEach((tile, i) => {
    const [x, y] = tileCenter(tile);
    if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
  });
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.stroke();
  ctx.setLineDash([]);
}

/* ===== Pixel-Art Terrain & Border Rendering ===== */
function drawTerrain(danger) {
  const raidedSet = state.raidedWaters || new Set();

  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      const id = tileId(x, y);
      const type = state.terrain[id];
      const px = x * TILE, py = y * TILE;

      const spriteName =
        type === MOUNTAIN ? "mountain" :
        type === MUD      ? "mud" :
        type === DESERT   ? "desert" :
        type === SNOW     ? "snow" :
        type === FOREST   ? "forest" :
        type === RIVER    ? "river" :
        type === BRIDGE   ? "bridge" :
        type === WATER    ? (raidedSet.has(id) ? "waterRaided" : "water") :
        type === FOOD     ? "food" :
        ((x + y) % 2 ? "openA" : "openB");

      SPRITES.draw(ctx, spriteName, px, py, TILE);

      // Subtle tactical patrol coverage overlay
      const level = danger[id];
      if (level && !isSolid(type)) {
        ctx.fillStyle = `rgba(43, 108, 176, ${Math.min(0.34, 0.09 * level)})`;
        ctx.fillRect(px, py, TILE, TILE);
      }
    }
  }
}

function drawBorder() {
  for (let i = 0; i < GRID; i++) {
    SPRITES.draw(ctx, "border", i * TILE, 0, TILE);
    SPRITES.draw(ctx, "border", i * TILE, (GRID - 1) * TILE, TILE);
    SPRITES.draw(ctx, "border", 0, i * TILE, TILE);
    SPRITES.draw(ctx, "border", (GRID - 1) * TILE, i * TILE, TILE);
  }
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 1;
  ctx.strokeRect(TILE + 0.5, TILE + 0.5, BASE_PX - 2 * TILE - 1, BASE_PX - 2 * TILE - 1);
}

function drawSpawnRegions() {
  if (!state.spawns.length || state.phase === "home") return;
  const box = (region, margin) => [
    (region[0] - margin) * TILE, (region[1] - margin) * TILE,
    (REGION_SIZE + 2 * margin) * TILE, (REGION_SIZE + 2 * margin) * TILE
  ];
  const wave = Math.min(state.wave, MAX_WAVES - 1);

  const zone = box(spawnInfo(wave).region, ZONE_MARGIN);
  ctx.fillStyle = "rgba(30, 36, 43, 0.06)";
  ctx.fillRect(...zone);
  ctx.setLineDash([3, 3]);
  ctx.strokeStyle = "rgba(30, 36, 43, 0.4)";
  ctx.lineWidth = 1;
  ctx.strokeRect(...zone);

  const [nx, ny, nw, nh] = box(spawnInfo(wave).region, 0);
  ctx.setLineDash([]);
  ctx.fillStyle = "rgba(42, 157, 143, 0.22)";
  ctx.fillRect(nx, ny, nw, nh);
  ctx.strokeStyle = COLORS.spawn;
  ctx.lineWidth = 2;
  ctx.strokeRect(nx, ny, nw, nh);

  // Pixel art drop-off pickup truck in corner
  SPRITES.draw(ctx, "truck", nx + 2, ny + 2, TILE);
}

function drawTower(t) {
  const type = t[2];
  const def = TOWER_TYPES[type];
  const x = t[0] * TILE, y = t[1] * TILE;

  if (def.shape === "forward") {
    SPRITES.draw(ctx, "cannon_" + (t[3] || 0), x, y, TILE);
  } else {
    SPRITES.draw(ctx, type, x, y, TILE);
  }

  // Fence structural integrity bar
  if (def.wall) {
    ctx.fillStyle = "#1e242b";
    ctx.fillRect(x + 1, y + TILE - 3, TILE - 2, 2);
    ctx.fillStyle = "#2ecc71";
    ctx.fillRect(x + 1, y + TILE - 3, Math.round((TILE - 2) * Math.max(0, t[4]) / def.hp), 2);
  }
}

function drawPreview() {
  if (!state.hover || (state.phase !== "place" && state.phase !== "setup")) return;
  const [hx, hy] = state.hover;
  const type = state.selected, def = TOWER_TYPES[type];
  const meta = UNIT_META[type] || { color: def.color };
  const okSpot = canBuild(hx, hy, state.wave, !!def.wall) &&
                 !state.towers.some(t => t[0] === hx && t[1] === hy) &&
                 state.gold >= def.cost &&
                 !(def.max && ownedCount(state.towers, type) >= def.max);

  ctx.fillStyle = okSpot ? "rgba(43, 108, 176, 0.26)" : "rgba(192, 57, 43, 0.28)";
  for (const [dx, dy] of FOOT[type][state.dir].list) {
    const tx = hx + dx, ty = hy + dy;
    if (!inBounds(tx, ty)) continue;
    ctx.fillRect(tx * TILE, ty * TILE, TILE, TILE);
    if (okSpot && def.shape === "forward") {
      ctx.strokeStyle = "rgba(217, 119, 6, 0.5)";
      ctx.lineWidth = 1;
      ctx.strokeRect(tx * TILE + 2.5, ty * TILE + 2.5, TILE - 5, TILE - 5);
    }
  }
  ctx.strokeStyle = okSpot ? meta.color : "#c0392b";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(hx * TILE + 0.5, hy * TILE + 0.5, TILE - 1, TILE - 1);
}

function drawEnemies(pos) {
  const route = state.route, sim = state.anim.sim, thirst = state.routeInfo.death;
  const tick = Math.floor(pos);
  const activePositions = [];

  for (let i = 0; i < ENEMIES_PER_WAVE; i++) {
    const trace = sim.trace[i];
    const k = trace[Math.min(tick, trace.length - 1)];
    if (k < 0) continue;

    // Non-lethal Apprehended pixel badge
    if (sim.dead[i] >= 0 && k >= sim.dead[i]) {
      const tile = route[sim.dead[i]];
      SPRITES.draw(ctx, "caught", tileX(tile) * TILE, tileY(tile) * TILE, TILE);
      continue;
    }

    // Mission aborted white flag
    if (thirst >= 0 && k >= thirst) {
      if (i === 0) {
        const tile = route[thirst];
        SPRITES.draw(ctx, "aborted", tileX(tile) * TILE, tileY(tile) * TILE, TILE);
      }
      continue;
    }

    if (sim.exit[i] >= 0 && tick > sim.exit[i]) continue;

    const tile = route[k];
    const px = tileX(tile) * TILE, py = tileY(tile) * TILE;
    activePositions.push({ i, x: px + TILE / 2, y: py + TILE / 2, tile });

    SPRITES.draw(ctx, i >= 7 ? "poacherHeavy" : "poacher", px, py, TILE);
  }

  // Surveillance Drone cyan tracking laser
  for (const t of state.towers) {
    if (t[2] !== "sniper") continue;
    let best = null;
    for (const p of activePositions) {
      if (inTowerRange(tileX(p.tile), tileY(p.tile), t)) {
        if (!best || p.i > best.i) best = p;
      }
    }
    if (best) {
      const tx = t[0] * TILE + TILE / 2, ty = t[1] * TILE + TILE / 2;
      ctx.strokeStyle = "rgba(6, 182, 212, 0.85)";
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 2]);
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(best.x, best.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
}

/* ===== Patrol Shop & Wildlife HUD ===== */
const DIR_LABELS = ["↑", "→", "↓", "←"];

function buildShop() {
  const shop = $("shop");
  shop.innerHTML = "";
  for (const [id, def] of Object.entries(TOWER_TYPES)) {
    const meta = UNIT_META[id] || { label: def.name, color: def.color, info: def.info };
    const btn = document.createElement("button");
    btn.className = "tower-btn";
    btn.dataset.type = id;
    btn.innerHTML = `<i style="background:${meta.color}"></i><b>${meta.label}</b><em>$${def.cost}</em><small>${meta.info}</small>`;
    btn.title = meta.label + ": " + meta.info;
    btn.onclick = () => { state.selected = id; draw(); };
    shop.appendChild(btn);
  }
  const dirs = document.createElement("div");
  dirs.id = "dirs";
  dirs.innerHTML = "<span>Aim net:</span>";
  DIR_LABELS.forEach((label, dir) => {
    const btn = document.createElement("button");
    btn.dataset.dir = dir;
    btn.textContent = label;
    btn.onclick = () => { state.dir = dir; draw(); };
    dirs.appendChild(btn);
  });
  const hint = document.createElement("span");
  hint.textContent = "(R to rotate)";
  dirs.appendChild(hint);
  shop.appendChild(dirs);
}

function updateShop() {
  document.querySelectorAll(".tower-btn").forEach(btn => {
    btn.classList.toggle("selected", btn.dataset.type === state.selected);
    const def = TOWER_TYPES[btn.dataset.type], owned = ownedCount(state.towers, btn.dataset.type);
    btn.classList.toggle("poor", def.cost > state.gold || (def.max && owned >= def.max));
    const price = btn.querySelector("em");
    if (price) price.textContent = "$" + def.cost + (def.max ? " · " + owned + "/" + def.max : "");
  });
  const dirs = $("dirs");
  dirs.style.display = TOWER_TYPES[state.selected].shape === "forward" ? "flex" : "none";
  dirs.querySelectorAll("button").forEach(btn => btn.classList.toggle("selected", +btn.dataset.dir === state.dir));
}

function updateWildlifeIcons(lives) {
  const box = $("wildlifeIcons");
  if (!box) return;
  if (box.children.length !== MAX_LIVES) {
    box.innerHTML = "";
    for (let i = 0; i < MAX_LIVES; i++) {
      const dot = document.createElement("span");
      dot.className = "w-icon";
      box.appendChild(dot);
    }
  }
  for (let i = 0; i < MAX_LIVES; i++) {
    box.children[i].classList.toggle("lost", i >= lives);
  }
}

let lastCenteredWave = -1;

function updateHud(pos) {
  const lives = Math.max(0, state.lives);
  const won = state.phase === "idle" && state.wave >= MAX_WAVES;
  const lost = state.phase === "over";
  const placing = state.phase === "place" || state.phase === "setup";

  $("healthFill").style.width = (lives / MAX_LIVES) * 100 + "%";
  $("healthText").textContent = lives + "/" + MAX_LIVES;
  updateWildlifeIcons(lives);
  $("waveText").textContent = "Wave " + Math.min(MAX_WAVES, state.wave + (won || lost ? 0 : 1)) + "/" + MAX_WAVES;
  $("difficultyText").textContent = DIFFICULTY[state.depth].name + " (d" + state.depth + ")";
  $("log").textContent = state.message;
  $("goldText").textContent = state.gold;
  updateShop();
  $("shop").style.display = state.phase === "home" ? "none" : "";

  const skip = $("skipBtn");
  skip.textContent = state.phase === "setup" ? "Start Wave 1" : "Run Incursion";
  skip.disabled = !(state.phase === "setup" || state.phase === "place");

  let thirst = 1, hunger = 1;
  if (state.anim && pos !== undefined && state.routeInfo) {
    const k = Math.max(0, Math.min(state.route.length - 1, Math.floor(pos)));
    thirst = state.routeInfo.th[k] / THIRST_MAX;
    hunger = state.routeInfo.hu[k] / HUNGER_MAX;
  }
  $("thirstFill").style.width = thirst * 100 + "%";
  $("hungerFill").style.width = hunger * 100 + "%";

  $("banner").style.display = placing ? "block" : "none";
  $("banner").textContent = state.phase === "setup"
    ? "Drag map to pan · Scroll to zoom · Click to deploy patrols"
    : "Deploy patrols ($" + state.gold + " left), then press Run Incursion";

  $("endScreen").style.display = won || lost ? "flex" : "none";
  $("endTitle").textContent = won ? "Reserve Protected!" : "Wildlife Population Depleted";

  if (state.phase === "setup" && state.spawns.length && lastCenteredWave !== 0) {
    lastCenteredWave = 0;
    const [rx, ry] = spawnInfo(0).region;
    setTimeout(() => centerOnTile(rx + REGION_SIZE / 2, ry + REGION_SIZE / 2), 40);
  } else if (state.phase === "home") {
    lastCenteredWave = -1;
  }
}

function draw(pos) {
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, BASE_PX, BASE_PX);
  const practice = $("showRoute").checked;

  drawTerrain(dangerMap(state.towers));
  drawBorder();
  drawSpawnRegions();

  if (state.phase === "place" && practice) {
    state.candidates.forEach(path => strokePath(path, "rgba(43, 108, 176, 0.55)", 1.5, [4, 3]));
  }
  if (state.route && (state.phase === "run" || practice)) strokePath(state.route, COLORS.route, 2, [4, 2]);
  if (state.lastRoute && !state.route) strokePath(state.lastRoute, "rgba(217, 119, 6, 0.35)", 1.5, [2, 2]);

  for (const t of state.towers) drawTower(t);
  drawPreview();

  if (state.anim && pos !== undefined) drawEnemies(pos);
  updateHud(pos);
}

initCameraControls();
