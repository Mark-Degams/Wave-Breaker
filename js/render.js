"use strict";

const canvas = $("canvas");
canvas.width = canvas.height = GRID * TILE;
const ctx = canvas.getContext("2d");

/* ===== Tactical Field-Map Color Palette ===== */
const COLORS = {
  tileA: "#c8d6b9", tileB: "#bfd0ae",
  mountain: "#4a5160", mountainTop: "#788296", mountainShadow: "#353b47",
  mud: "#a68a64", mudDark: "#856c4c",
  desert: "#e8c97a", desertDot: "#c9a652",
  snow: "#e4eef8", snowLine: "#b9c9da",
  forest: "#6b9e78", tree: "#3b6e4c", treeLight: "#4f8560",
  river: "#2f6fb0", riverLine: "#7fb5e6",
  bridge: "#9c6b3e", bridgePlank: "#6d4827",
  waterBank: "#dec484", water: "#3da5d9", waterLight: "#7fc8eb",
  cacheCrate: "#556b2f", cacheStrap: "#8b5a2b",
  road: "#595e66", roadLine: "#e6b800",
  spawn: "#2a9d8f",
  poacher: "#6b4226", poacherHat: "#374151", poacherCamo: "#3f5335",
  route: "#d97706",
  ink: "#1e242b"
};

/* Non-lethal display metadata (keeps config.js keys intact so nothing breaks) */
const UNIT_META = {
  post:   { label: "Patrol Post",        color: "#2b6cb0", info: "Balanced ranger patrol (4-tile radius)." },
  watch:  { label: "Lookout",            color: "#2a9d8f", info: "Wide 6-tile observation. Max 3." },
  cannon: { label: "Net Launcher",       color: "#d97706", info: "High containment in a forward strip." },
  sniper: { label: "Surveillance Drone", color: "#1f2937", info: "Tracks highest-evasion poacher." },
  wall:   { label: "Fence Line",         color: "#718096", info: "Delays poachers; they must cut through." }
};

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

/* ===== 2D Tile & Environment Rendering ===== */
function drawWaterhole(x, y, raided) {
  const cx = x + TILE / 2, cy = y + TILE / 2;
  // Sandy mudbank + turquoise pool
  ctx.fillStyle = COLORS.waterBank;
  ctx.beginPath();
  ctx.ellipse(cx, cy, TILE * 0.48, TILE * 0.40, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = COLORS.water;
  ctx.beginPath();
  ctx.ellipse(cx, cy, TILE * 0.36, TILE * 0.28, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = COLORS.waterLight;
  ctx.beginPath();
  ctx.ellipse(cx - 1.5, cy - 1, TILE * 0.16, TILE * 0.09, 0, 0, Math.PI * 2);
  ctx.fill();

  // Miniature wildlife silhouettes drinking at unraided waterholes
  if (!raided) {
    ctx.fillStyle = "#334155";
    // Tiny rhino/elephant dots on bank
    ctx.fillRect(x + 2, y + 2, 4, 2.5);
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(x + 6, y + 2, 1.2, 1); // tusk/horn glint

    ctx.fillStyle = "#475569";
    ctx.fillRect(x + TILE - 6, y + TILE - 4.5, 4, 2.5);
  }
}

function drawSupplyCache(x, y) {
  const cx = x + TILE / 2, cy = y + TILE / 2;
  // Olive-drab hidden stash crate with brown rope strap
  ctx.fillStyle = COLORS.cacheCrate;
  ctx.fillRect(cx - 5, cy - 4, 10, 8);
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 1;
  ctx.strokeRect(cx - 5, cy - 4, 10, 8);

  ctx.fillStyle = COLORS.cacheStrap;
  ctx.fillRect(cx - 5, cy - 1, 10, 2);
  ctx.fillRect(cx - 1, cy - 4, 2, 8);
}

function drawTerrain(danger) {
  const raidedSet = state.raidedWaters || new Set();

  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      const id = tileId(x, y);
      const type = state.terrain[id];
      const px = x * TILE, py = y * TILE;
      const cx = px + TILE / 2, cy = py + TILE / 2;

      // Base ground color
      ctx.fillStyle = type === MOUNTAIN ? COLORS.mountain
                    : type === MUD ? COLORS.mud
                    : type === DESERT ? COLORS.desert
                    : type === SNOW ? COLORS.snow
                    : type === FOREST ? COLORS.forest
                    : type === RIVER ? COLORS.river
                    : type === BRIDGE ? COLORS.bridge
                    : (x + y) % 2 ? COLORS.tileA : COLORS.tileB;
      ctx.fillRect(px, py, TILE, TILE);

      // Terrain detail sprites
      if (type === MOUNTAIN) {
        ctx.fillStyle = COLORS.mountainShadow;
        ctx.beginPath();
        ctx.moveTo(cx, py + 2);
        ctx.lineTo(px + TILE - 2, py + TILE - 2);
        ctx.lineTo(px + 2, py + TILE - 2);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = COLORS.mountainTop;
        ctx.beginPath();
        ctx.moveTo(cx, py + 2);
        ctx.lineTo(cx + 3, py + 8);
        ctx.lineTo(cx - 2, py + 7);
        ctx.closePath();
        ctx.fill();
      } else if (type === DESERT) {
        ctx.fillStyle = COLORS.desertDot;
        ctx.fillRect(px + 3, py + 4, 2, 1.5);
        ctx.fillRect(px + 10, py + 8, 2, 1.5);
        ctx.fillRect(px + 5, py + 12, 2, 1.5);
      } else if (type === SNOW) {
        ctx.strokeStyle = COLORS.snowLine;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px + 3, py + 6); ctx.lineTo(px + 9, py + 6);
        ctx.moveTo(px + 6, py + 11); ctx.lineTo(px + 13, py + 11);
        ctx.stroke();
      } else if (type === MUD) {
        ctx.fillStyle = COLORS.mudDark;
        ctx.beginPath();
        ctx.ellipse(cx - 2, cy + 1, 3, 1.8, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + 3, cy - 2, 2, 1.2, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (type === FOREST) {
        // Layered canopy silhouette
        ctx.fillStyle = COLORS.tree;
        ctx.beginPath();
        ctx.arc(cx - 2, cy + 1, 4.5, 0, Math.PI * 2);
        ctx.arc(cx + 2.5, cy - 1, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = COLORS.treeLight;
        ctx.beginPath();
        ctx.arc(cx, cy - 2, 2.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (type === RIVER) {
        ctx.strokeStyle = COLORS.riverLine;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(px + 2, cy);
        ctx.quadraticCurveTo(cx - 3, cy - 3.5, cx, cy);
        ctx.quadraticCurveTo(cx + 3, cy + 3.5, px + TILE - 2, cy);
        ctx.stroke();
      } else if (type === BRIDGE) {
        ctx.fillStyle = COLORS.bridgePlank;
        for (let k = 2; k < TILE; k += 4) ctx.fillRect(px + 1, py + k, TILE - 2, 1.5);
      } else if (type === WATER) {
        drawWaterhole(px, py, raidedSet.has(id));
      } else if (type === FOOD) {
        drawSupplyCache(px, py);
      }

      // Subtle patrol coverage heat overlay (cool tactical blue instead of lethal red)
      const level = danger[id];
      if (level && !isSolid(type)) {
        ctx.fillStyle = `rgba(43, 108, 176, ${Math.min(0.36, 0.10 * level)})`;
        ctx.fillRect(px, py, TILE, TILE);
      }
    }
  }
}

/* Perimeter Extraction Road along all 4 borders */
function drawBorder() {
  const W = canvas.width, H = canvas.height;
  ctx.fillStyle = "rgba(89, 94, 102, 0.78)";
  ctx.fillRect(0, 0, W, TILE);
  ctx.fillRect(0, H - TILE, W, TILE);
  ctx.fillRect(0, TILE, TILE, H - 2 * TILE);
  ctx.fillRect(W - TILE, TILE, TILE, H - 2 * TILE);

  // Dashed yellow highway centerlines
  ctx.strokeStyle = COLORS.roadLine;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 6]);
  ctx.strokeRect(TILE / 2, TILE / 2, W - TILE, H - TILE);
  ctx.setLineDash([]);

  // Inner reserve boundary line
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(TILE, TILE, W - 2 * TILE, H - 2 * TILE);
}

/* Poacher Drop-Off Zone (Spawn Region) with tactical brackets & vehicle mark */
function drawSpawnRegions() {
  if (!state.spawns.length || state.phase === "home") return;
  const box = (region, margin) => [
    (region[0] - margin) * TILE, (region[1] - margin) * TILE,
    (REGION_SIZE + 2 * margin) * TILE, (REGION_SIZE + 2 * margin) * TILE
  ];
  const wave = Math.min(state.wave, MAX_WAVES - 1);

  // No-build buffer zone
  const zone = box(spawnInfo(wave).region, ZONE_MARGIN);
  ctx.fillStyle = "rgba(30, 36, 43, 0.05)";
  ctx.fillRect(...zone);
  ctx.setLineDash([3, 4]);
  ctx.strokeStyle = "rgba(30, 36, 43, 0.35)";
  ctx.lineWidth = 1;
  ctx.strokeRect(...zone);

  // Active 4x4 Drop-off Zone
  const [nx, ny, nw, nh] = box(spawnInfo(wave).region, 0);
  ctx.setLineDash([]);
  ctx.fillStyle = "rgba(42, 157, 143, 0.22)";
  ctx.fillRect(nx, ny, nw, nh);
  ctx.strokeStyle = COLORS.spawn;
  ctx.lineWidth = 2;
  ctx.strokeRect(nx, ny, nw, nh);

  // Tiny off-road vehicle icon in top-left corner of drop-off zone
  ctx.fillStyle = "#374151";
  ctx.fillRect(nx + 4, ny + 4, 11, 6);
  ctx.fillStyle = "#94a3b8";
  ctx.fillRect(nx + 6, ny + 5, 4, 4);

  // Label
  ctx.fillStyle = COLORS.ink;
  ctx.font = "bold 8px system-ui, sans-serif";
  ctx.fillText("DROP-OFF", nx + 4, ny + nh - 4);
}

/* ===== Non-Lethal Patrol Unit Sprites ===== */
function drawTower(t) {
  const type = t[2];
  const def = TOWER_TYPES[type];
  const meta = UNIT_META[type] || { color: def.color };
  const x = t[0] * TILE, y = t[1] * TILE;
  const cx = x + TILE / 2, cy = y + TILE / 2;

  // Fence Line (wall)
  if (def.wall) {
    ctx.fillStyle = "#4a5568";
    ctx.fillRect(x + 1, y + 2, 2.5, TILE - 6);
    ctx.fillRect(x + TILE - 3.5, y + 2, 2.5, TILE - 6);
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x + 3, y + 4); ctx.lineTo(x + TILE - 3, y + 4);
    ctx.moveTo(x + 3, y + 8); ctx.lineTo(x + TILE - 3, y + 8);
    ctx.moveTo(x + 3, y + 4); ctx.lineTo(x + TILE - 3, y + 8);
    ctx.moveTo(x + TILE - 3, y + 4); ctx.lineTo(x + 3, y + 8);
    ctx.stroke();

    // Structural integrity bar
    ctx.fillStyle = "#1e242b";
    ctx.fillRect(x + 1, y + TILE - 4, TILE - 2, 3);
    ctx.fillStyle = "#2ecc71";
    ctx.fillRect(x + 1, y + TILE - 4, (TILE - 2) * Math.max(0, t[4]) / def.hp, 3);
    return;
  }

  // Ground shadow
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.beginPath();
  ctx.ellipse(cx, cy + 5, 6, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (type === "post") {
    // Patrol Post: Ranger badge shield cabin
    ctx.fillStyle = meta.color;
    ctx.fillRect(x + 2.5, y + 2.5, TILE - 5, TILE - 5);
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(x + 2.5, y + 2.5, TILE - 5, TILE - 5);
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.moveTo(cx, y + 4.5);
    ctx.lineTo(cx + 3, y + 7);
    ctx.lineTo(cx, y + 11.5);
    ctx.lineTo(cx - 3, y + 7);
    ctx.closePath();
    ctx.fill();
  } else if (type === "watch") {
    // Lookout Tower: Octagonal cabin + radar dot
    ctx.fillStyle = meta.color;
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = "#e6b800";
    ctx.beginPath();
    ctx.arc(cx, cy, 2.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === "cannon") {
    // Net Launcher: Safety-amber directional housing + chevron
    ctx.fillStyle = meta.color;
    ctx.fillRect(x + 2, y + 2, TILE - 4, TILE - 4);
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(x + 2, y + 2, TILE - 4, TILE - 4);
    const [dx, dy] = DIRS[t[3]];
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.moveTo(cx + dx * 5, cy + dy * 5);
    ctx.lineTo(cx - dy * 3.5 - dx, cy + dx * 3.5 - dy);
    ctx.lineTo(cx + dy * 3.5 - dx, cy - dx * 3.5 - dy);
    ctx.closePath();
    ctx.fill();
  } else if (type === "sniper") {
    // Surveillance Drone: Quadcopter X-frame + cyan optics
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 3, y + 3); ctx.lineTo(x + TILE - 3, y + TILE - 3);
    ctx.moveTo(x + TILE - 3, y + 3); ctx.lineTo(x + 3, y + TILE - 3);
    ctx.stroke();

    ctx.fillStyle = "#64748b";
    for (const [rx, ry] of [[3, 3], [TILE - 3, 3], [3, TILE - 3], [TILE - 3, TILE - 3]]) {
      ctx.beginPath(); ctx.arc(x + rx, y + ry, 2.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "#06b6d4";
    ctx.beginPath(); ctx.arc(cx, cy, 2.6, 0, Math.PI * 2); ctx.fill();
  }
}

/* Placement preview with woven net-grid pattern for Net Launcher */
function drawPreview() {
  if (!state.hover || (state.phase !== "place" && state.phase !== "setup")) return;
  const [hx, hy] = state.hover;
  const type = state.selected, def = TOWER_TYPES[type];
  const meta = UNIT_META[type] || { color: def.color };
  const okSpot = canBuild(hx, hy, state.wave, !!def.wall) &&
                 !state.towers.some(t => t[0] === hx && t[1] === hy) &&
                 state.gold >= def.cost &&
                 !(def.max && ownedCount(state.towers, type) >= def.max);

  ctx.fillStyle = okSpot ? "rgba(43, 108, 176, 0.25)" : "rgba(192, 57, 43, 0.28)";
  for (const [dx, dy] of FOOT[type][state.dir].list) {
    const tx = hx + dx, ty = hy + dy;
    if (!inBounds(tx, ty)) continue;
    ctx.fillRect(tx * TILE, ty * TILE, TILE, TILE);
    // Net-grid weave for Net Launcher
    if (okSpot && def.shape === "forward") {
      ctx.strokeStyle = "rgba(217, 119, 6, 0.45)";
      ctx.lineWidth = 0.8;
      ctx.strokeRect(tx * TILE + 2, ty * TILE + 2, TILE - 4, TILE - 4);
    }
  }
  ctx.strokeStyle = okSpot ? meta.color : "#c0392b";
  ctx.lineWidth = 2;
  ctx.strokeRect(hx * TILE + 1, hy * TILE + 1, TILE - 2, TILE - 2);
}

/* Poachers, Drone Tracking Lines, and Non-Lethal Apprehension Markers */
function drawEnemies(pos) {
  const route = state.route, sim = state.anim.sim;
  const tick = Math.floor(pos);
  const activePositions = [];

  for (let i = 0; i < ENEMIES_PER_WAVE; i++) {
    const trace = sim.trace[i];
    const k = trace[Math.min(tick, trace.length - 1)];
    if (k < 0) continue;

    if (sim.dead[i] >= 0 && k >= sim.dead[i]) {
      const [ax, ay] = tileCenter(route[sim.dead[i]]);
      if (sim.cause[i] === "tower") {
        // Apprehended marker (remains visible on the tile where stopped!)
        ctx.fillStyle = "rgba(43, 108, 176, 0.88)";
        ctx.beginPath();
        ctx.arc(ax, ay, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#e6b800";
        ctx.lineWidth = 1.2;
        ctx.stroke();
      } else {
        // Mission aborted: this poacher ran out of water or rations
        ctx.fillStyle = "#fff";
        ctx.fillRect(ax - 3, ay - 4, 6, 4);
        ctx.strokeStyle = COLORS.ink;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(ax - 3, ay - 5); ctx.lineTo(ax - 3, ay + 5); ctx.stroke();
      }
      continue;
    }

    if (sim.exit[i] >= 0 && tick > sim.exit[i]) continue;

    const [x, y] = tileCenter(route[k]);
    activePositions.push({ i, x, y, tile: route[k] });

    // Top-down camouflaged poacher sprite (higher evasion = darker camo cloak)
    const highEvasion = i >= 7;
    ctx.fillStyle = highEvasion ? COLORS.poacherCamo : COLORS.poacher;
    ctx.beginPath();
    ctx.arc(x, y, highEvasion ? 5.2 : 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Bush hat center
    ctx.fillStyle = COLORS.poacherHat;
    ctx.beginPath();
    ctx.arc(x, y, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Draw Surveillance Drone cyan tracking lasers to highest-evasion poacher in range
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
      ctx.strokeStyle = "rgba(6, 182, 212, 0.72)";
      ctx.lineWidth = 1.4;
      ctx.setLineDash([3, 3]);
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
  hint.textContent = "(or press R)";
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

function updateHud(pos) {
  const lives = Math.max(0, state.lives);
  const won = state.phase === "idle" && state.wave >= MAX_WAVES;
  const lost = state.phase === "over";
  const placing = state.phase === "place" || state.phase === "setup";

  $("healthFill").style.width = (lives / MAX_LIVES) * 100 + "%";
  $("healthText").textContent = lives + "/" + MAX_LIVES;
  updateWildlifeIcons(lives);
  $("waveText").textContent = "Incursion " + Math.min(MAX_WAVES, state.wave + (won || lost ? 0 : 1)) + "/" + MAX_WAVES;
  $("difficultyText").textContent = DIFFICULTY[state.depth].name + " (depth " + state.depth + ")";
  $("log").textContent = state.message;
  $("goldText").textContent = state.gold;
  updateShop();
  $("shop").style.display = state.phase === "home" ? "none" : "";

  const skip = $("skipBtn");
  skip.textContent = state.phase === "setup" ? "Deploy & Start Wave 1" : "Run Incursion";
  skip.disabled = !(state.phase === "setup" || state.phase === "place");

  // supplies of the poacher who is lowest on each meter among those still walking (or waiting at a wall)
  let thirst = 1, hunger = 1;
  if (state.anim && pos !== undefined) {
    const sim = state.anim.sim, tick = Math.max(0, Math.floor(pos));
    for (let i = 0; i < ENEMIES_PER_WAVE; i++) {
      const at = Math.min(tick, sim.trace[i].length - 1), k = sim.trace[i][at];
      if (k < 0 || (sim.dead[i] >= 0 && k >= sim.dead[i]) || (sim.exit[i] >= 0 && tick > sim.exit[i])) continue;
      thirst = Math.min(thirst, sim.th[i][at] / THIRST_MAX);
      hunger = Math.min(hunger, sim.hu[i][at] / HUNGER_MAX);
    }
  }
  $("thirstFill").style.width = thirst * 100 + "%";
  $("hungerFill").style.width = hunger * 100 + "%";

  $("banner").style.display = placing ? "block" : "none";
  $("banner").textContent = state.phase === "setup"
    ? "Allocate conservation funding to patrols, then press Start"
    : "Deploy patrols ($" + state.gold + " remaining), then press Run Incursion";

  $("endScreen").style.display = won || lost ? "flex" : "none";
  $("endTitle").textContent = won ? "Reserve Protected!" : "Wildlife Population Depleted";
}

function draw(pos) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const practice = $("showRoute").checked;

  drawTerrain(dangerMap(state.towers));
  drawBorder();
  drawSpawnRegions();

  if (state.phase === "place" && practice) {
    state.candidates.forEach(path => strokePath(path, "rgba(43, 108, 176, 0.48)", 2, [5, 4]));
  }
  if (state.route && (state.phase === "run" || practice)) strokePath(state.route, COLORS.route, 2.8, [6, 3]);
  if (state.lastRoute && !state.route) strokePath(state.lastRoute, "rgba(217, 119, 6, 0.35)", 2, [3, 3]);

  for (const t of state.towers) drawTower(t);
  drawPreview();

  if (state.anim && pos !== undefined) drawEnemies(pos);
  updateHud(pos);
}