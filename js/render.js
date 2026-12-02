"use strict";

const canvas = $("canvas");
canvas.width = canvas.height = GRID * TILE;      // follows the board size
const ctx = canvas.getContext("2d");

const COLORS = {
  mountain: "#4a5160", mountainTop: "#6b7385", mud: "#d8c7a3", water: "#4aa3df", waterLight: "#a9d6f5",
  desert: "#f0d98c", desertDot: "#d3b35e", snow: "#e4eef8", snowDot: "#ffffff", forest: "#a9d3a4", tree: "#2f7d46",
  river: "#2f6fb0", riverLine: "#6fa8dc", bridge: "#b07d4b", bridgePlank: "#7a5230",
  food: "#e67e22", leaf: "#3f9b5a", tileA: "#eef1f6", tileB: "#e6eaf1",
  tower: "#2f6fbf", border: "#c0392b", spawn: "#22a35a", enemy: "#8e44ad", route: "#f39c12"
};

const tileCenter = id => [tileX(id) * TILE + TILE / 2, tileY(id) * TILE + TILE / 2];

function strokePath(path, color, width, dash) {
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

function drawTerrain(danger) {
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      const type = state.terrain[tileId(x, y)];
      ctx.fillStyle = type === MOUNTAIN ? COLORS.mountain
                    : type === MUD ? COLORS.mud
                    : type === WATER ? COLORS.water
                    : type === DESERT ? COLORS.desert
                    : type === SNOW ? COLORS.snow
                    : type === FOREST ? COLORS.forest
                    : type === RIVER ? COLORS.river
                    : type === BRIDGE ? COLORS.bridge
                    : (x + y) % 2 ? COLORS.tileA : COLORS.tileB;
      ctx.fillRect(x * TILE, y * TILE, TILE, TILE);

      const cx = x * TILE + TILE / 2, cy = y * TILE + TILE / 2;
      if (type === MOUNTAIN) {                            // little peak
        ctx.fillStyle = COLORS.mountainTop;
        ctx.beginPath();
        ctx.moveTo(cx, y * TILE + 3); ctx.lineTo(x * TILE + TILE - 3, y * TILE + TILE - 3);
        ctx.lineTo(x * TILE + 3, y * TILE + TILE - 3); ctx.closePath(); ctx.fill();
      } else if (type === DESERT || type === SNOW) {       // dots
        ctx.fillStyle = type === DESERT ? COLORS.desertDot : COLORS.snowDot;
        const px = x * TILE, py = y * TILE;
        ctx.fillRect(px + 4, py + 4, 2, 2); ctx.fillRect(px + 10, py + 7, 2, 2); ctx.fillRect(px + 5, py + 11, 2, 2);
      } else if (type === FOREST) {                         // small tree
        ctx.fillStyle = COLORS.tree;
        ctx.beginPath();
        ctx.moveTo(cx, y * TILE + 3); ctx.lineTo(x * TILE + TILE - 4, y * TILE + TILE - 4);
        ctx.lineTo(x * TILE + 4, y * TILE + TILE - 4); ctx.closePath(); ctx.fill();
      } else if (type === RIVER) {                          // wave line
        ctx.strokeStyle = COLORS.riverLine; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(x * TILE + 2, cy); ctx.quadraticCurveTo(cx - 3, cy - 4, cx, cy);
        ctx.quadraticCurveTo(cx + 3, cy + 4, x * TILE + TILE - 2, cy); ctx.stroke();
      } else if (type === BRIDGE) {                         // planks
        ctx.fillStyle = COLORS.bridgePlank;
        for (let k = 3; k < TILE; k += 5) ctx.fillRect(x * TILE + 1, y * TILE + k, TILE - 2, 1.5);
      } else if (type === WATER) {
        ctx.fillStyle = COLORS.waterLight;
        ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fill();
      } else if (type === FOOD) {
        ctx.fillStyle = COLORS.food;
        ctx.beginPath(); ctx.arc(cx, cy + 1, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = COLORS.leaf;
        ctx.fillRect(cx - 1, cy - 7, 2, 4);
      }

      const level = danger[tileId(x, y)];
      if (level && !isSolid(type)) {                   // red tint = tower danger
        ctx.fillStyle = `rgba(220,60,60,${Math.min(0.55, 0.14 * level)})`;
        ctx.fillRect(x * TILE, y * TILE, TILE, TILE);
      }
    }
  }
}

/* the whole border is the exit: poachers win a life by reaching it */
function drawBorder() {
  ctx.fillStyle = "rgba(192,57,43,.28)";
  ctx.fillRect(0, 0, canvas.width, TILE);
  ctx.fillRect(0, canvas.height - TILE, canvas.width, TILE);
  ctx.fillRect(0, TILE, TILE, canvas.height - 2 * TILE);
  ctx.fillRect(canvas.width - TILE, TILE, TILE, canvas.height - 2 * TILE);
  ctx.strokeStyle = COLORS.border;
  ctx.lineWidth = 2;
  ctx.strokeRect(TILE, TILE, canvas.width - 2 * TILE, canvas.height - 2 * TILE);
}

/* only the CURRENT spawn region is shown (with its no-build margin); the next one stays hidden */
function drawSpawnRegions() {
  if (!state.spawns.length || state.phase === "home") return;
  const box = (region, margin) => [
    (region[0] - margin) * TILE, (region[1] - margin) * TILE, (REGION_SIZE + 2 * margin) * TILE, (REGION_SIZE + 2 * margin) * TILE
  ];
  const wave = Math.min(state.wave, MAX_WAVES - 1);

  const zone = box(spawnInfo(wave).region, ZONE_MARGIN);
  ctx.fillStyle = "rgba(0,0,0,.06)";
  ctx.fillRect(...zone);
  ctx.setLineDash([3, 4]); ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 1;
  ctx.strokeRect(...zone);

  const now = box(spawnInfo(wave).region, 0);
  ctx.setLineDash([]);
  ctx.fillStyle = "rgba(34,163,90,.30)"; ctx.fillRect(...now);
  ctx.strokeStyle = COLORS.spawn; ctx.lineWidth = 2; ctx.strokeRect(...now);

  ctx.setLineDash([]);
}

function drawEnemies(pos) {
  const route = state.route, cum = state.anim.cum, death = state.routeInfo.death;
  for (let i = 0; i < ENEMIES_PER_WAVE; i++) {
    const q = pos - i * ENEMY_GAP;
    if (q < 0 || q > route.length - 0.5) continue;
    const k = Math.min(route.length - 1, Math.floor(q));
    if (death >= 0 && k >= death) continue;               // died of thirst or hunger
    if (enemyHealth(i, state.wave) <= cum[k]) continue;   // shot dead
    const [x, y] = tileCenter(route[k]);
    ctx.fillStyle = COLORS.enemy;
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function updateHud(pos) {
  const lives = Math.max(0, state.lives);
  const won = state.phase === "idle" && state.wave >= MAX_WAVES;
  const lost = state.phase === "over";
  const placing = state.phase === "place" || state.phase === "setup";

  $("healthFill").style.width = (lives / MAX_LIVES) * 100 + "%";
  $("healthText").textContent = lives + "/" + MAX_LIVES;
  $("waveText").textContent = "Wave " + Math.min(MAX_WAVES, state.wave + (won || lost ? 0 : 1)) + "/" + MAX_WAVES;
  $("difficultyText").textContent = DIFFICULTY[state.depth].name + " (depth " + state.depth + ")";
  $("log").textContent = state.message;

  // meters of the lead enemy while a wave walks; full otherwise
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
    ? "Place a starting tower (" + state.setupLeft + " left)"
    : "Place a tower, or press Skip";

  $("endScreen").style.display = won || lost ? "flex" : "none";
  $("endTitle").textContent = won ? "You win!" : "The poachers got through";
}

/* pos = how far (in tiles) the first enemy has walked; only given during a wave */
function draw(pos) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const practice = $("showRoute").checked;

  drawTerrain(dangerMap(state.towers));
  drawBorder();
  drawSpawnRegions();

  if (state.phase === "place" && practice) {
    state.candidates.forEach(path => strokePath(path, "rgba(61,90,254,.5)", 2, [5, 4]));
  }
  if (state.route && (state.phase === "run" || practice)) strokePath(state.route, COLORS.route, 3, []);
  if (state.lastRoute && !state.route) strokePath(state.lastRoute, "rgba(243,156,18,.4)", 2, [3, 3]);

  ctx.fillStyle = COLORS.tower;
  for (const [tx, ty] of state.towers) ctx.fillRect(tx * TILE + 3, ty * TILE + 3, TILE - 6, TILE - 6);

  if (state.anim && pos !== undefined) drawEnemies(pos);
  updateHud(pos);
}