"use strict";

const canvas = $("canvas");
const BASE_PX = GRID * TILE;
canvas.width = canvas.height = BASE_PX;
const ctx = canvas.getContext("2d");

const COLORS = {
  spawn: "#2a9d8f",
  route: "#d97706",
  ink: "#1e242b"
};

const UNIT_META = {
  post:   { label: "Patrol Post",  color: "#2b6cb0", info: "Two rangers patrol a 4-tile radius on foot. They can't cross water, rivers (bridges are fine) or mountains." },
  watch:  { label: "Lookout",      color: "#2a9d8f", info: "Long-range shots, blind up close. Build it on a mountain for more reach (and a bigger blind zone)." },
  cannon: { label: "Net Launcher", color: "#d97706", info: "Aim a 2-tile zone within 10 tiles. Far shots can miss." },
  sniper: { label: "Drone",        color: "#1f2937", info: "Long-range tracker. Locks onto highest-evasion poachers." },
  wall:   { label: "Fence Line",   color: "#718096", info: "Blocks & delays poachers until they break through." },
  medic:  { label: "Ranger Station", color: "#22c55e", info: "Two rangers walk out to repair damaged patrols within 8 tiles. Slow, and they can't cross water or mountains." },
  tranq:  { label: "Tranquilizer", color: "#7c3aed", info: "Darts pierce a 9-tile line in front (R rotates), hitting every poacher on it. A hit halves a poacher's speed for 2.5 s." },
  light:  { label: "Floodlight",   color: "#facc15", info: "Circle: lights 4 tiles around. Beam: a cone 8 tiles long (R rotates, C switches mode). Poachers inside can't hide in forest." },
  nettrap:   { label: "Net Trap",   color: "#a3b18a", info: "One use. Slows the poacher that springs it, and up to 2 close by, to a quarter speed for 4 s." },
  spiketrap: { label: "Spike Trap", color: "#9ca3af", info: "Hurts each poacher that steps on it and wears itself down by the damage it deals. Rangers can repair it." },
  center: { label: "Visitor Center", color: "#f59e0b", info: "Earns +$6 at the end of every day while it stands." },
  lab:    { label: "Research Center", color: "#a78bfa", info: "A laboratory: research permanent upgrades. They cost days, not money, and only progress while the lab stands." }
};

const SQUAD_COLORS = ["#d97706", "#c0392b", "#8e44ad"];
const WEATHER_TINT = { heat: "rgba(255, 150, 40, 0.08)", cold: "rgba(150, 200, 255, 0.14)", fog: "rgba(235, 240, 245, 0.32)", storm: "rgba(40, 55, 90, 0.2)" };
/* Time of day while a day is running (poachers on the move): Easy is plain morning light, Normal is sunset, Hard is night.
   Building always happens in the morning, so the tint fades in when the day starts and fades out when it ends.
   mul: colour multiplied over the map at `alpha`; glow: warm haze on top; lamp: how bright floodlights shine. */
const DAY_THEME = {
  1: { name: "Morning", mul: null },
  2: { name: "Sunset", mul: [255, 168, 105], alpha: 0.6, glow: "rgba(255, 130, 30, 0.10)", lamp: 0.3, charLamp: 0.1, crewLamp: 0.12 },
  3: { name: "Night",  mul: [55, 75, 145],   alpha: 0.88, glow: null, lamp: 0.55, towerLamp: 0.32, charLamp: 0.2, crewLamp: 0.22 }
};
/* on the Night theme every working tower gives off a small soft light, this many tiles wide */
const TOWER_GLOW_R = 1.5;
/* soft warm-white light: bright in the middle, fading out, added on top of the tint so it blends. Call inside a "lighter" composite. */
const glowCache = new Map();
function softGlow(cx, cy, r, a) {
  const k = Math.max(2, Math.round(r));
  let spr = glowCache.get(k);
  if (!spr) {   // the gradient is baked once per radius; brightness `a` is applied as globalAlpha
    spr = document.createElement("canvas");
    spr.width = spr.height = k * 2;
    const g = spr.getContext("2d"), grad = g.createRadialGradient(k, k, 1, k, k, k);
    grad.addColorStop(0, "rgba(255, 232, 190, 0.7)");
    grad.addColorStop(0.45, "rgba(255, 218, 160, 0.32)");
    grad.addColorStop(1, "rgba(255, 210, 150, 0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, k * 2, k * 2);
    glowCache.set(k, spr);
  }
  const prev = ctx.globalAlpha;
  ctx.globalAlpha = Math.min(1, a);
  ctx.drawImage(spr, Math.round(cx - k), Math.round(cy - k));
  ctx.globalAlpha = prev;
}
/* Poachers are drawn after the time-of-day tint, so they used to stay full bright. They get the same tint baked into their
   sprite instead (CHAR_TINT: 1 = exactly the ground, a bit under keeps them readable), plus a soft glow behind them. */
const CHAR_TINT = 0.85;
const tintCache = new Map();
function tintedSprite(name) {
  const base = SPRITES.cache[name], th = DAY_THEME[state.depth];
  if (!base || !th || !th.mul || todAmt <= 0.001) return base;
  const q = Math.round(todAmt * 10), key = name + "|" + state.depth + "|" + q;
  let c = tintCache.get(key);
  if (!c) {
    const k = th.alpha * (q / 10) * CHAR_TINT, rgb = th.mul.map(v => Math.round(255 * (1 - k + k * v / 255)));
    c = document.createElement("canvas");
    c.width = base.width; c.height = base.height;
    const g = c.getContext("2d");
    g.drawImage(base, 0, 0);
    g.globalCompositeOperation = "multiply";
    g.fillStyle = `rgb(${rgb.join(",")})`;
    g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = "destination-in";   // keep only the sprite's own pixels
    g.drawImage(base, 0, 0);
    tintCache.set(key, c);
  }
  return c;
}
/* colour factors that match the sprite tint, so health bars and markers dim with the night instead of staying bright */
function charTint() {
  const th = DAY_THEME[state.depth];
  if (!th || !th.mul || todAmt <= 0.001) return null;
  const k = th.alpha * todAmt * CHAR_TINT;
  return th.mul.map(v => 1 - k + k * v / 255);
}
const tcol = (f, hex) => f ? "rgb(" + [1, 3, 5].map((i, c) => Math.round(parseInt(hex.slice(i, i + 2), 16) * f[c])).join(",") + ")" : hex;
const drawTinted = (name, x, y, size) => { const img = tintedSprite(name); if (img) ctx.drawImage(img, x, y, size, size); };
let todAmt = 0, todLast = 0;
function drawTimeOfDay() {
  const now = performance.now(), dt = Math.min(0.2, Math.max(0, (now - (todLast || now)) / 1000));
  todLast = now;
  if (state.phase === "setup" && state.wave === 0) todAmt = 0;   // a fresh game always starts in daylight
  const target = state.phase === "run" ? 1 : 0;
  todAmt += Math.sign(target - todAmt) * Math.min(Math.abs(target - todAmt), dt / 1.5);
  const th = DAY_THEME[state.depth];
  if (!th || !th.mul || todAmt <= 0.001) return;
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  ctx.globalAlpha = th.alpha * todAmt;
  ctx.fillStyle = `rgb(${th.mul.join(",")})`;
  ctx.fillRect(0, 0, BASE_PX, BASE_PX);
  ctx.restore();
  if (th.glow) {
    ctx.save();
    ctx.globalAlpha = todAmt;
    ctx.fillStyle = th.glow;
    ctx.fillRect(0, 0, BASE_PX, BASE_PX);
    ctx.restore();
  }
  // lamps shine once it gets dark: a soft warm-white falloff added on top of the tint, so it blends instead of a flat yellow disc
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (const t of state.towers) {
    const def = TOWER_TYPES[t[2]];
    if (!isBuilt(t) || towerHp(t) <= 0) continue;
    const cx = (t[0] + 0.5) * TILE, cy = (t[1] + 0.5) * TILE;
    if (def.light) {
      const beam = def.cone && t[3] >= CONE, r = (beam ? def.cone.range : def.range) * TILE;
      ctx.save();
      if (beam) {
        const [fx, fy] = DIRS[t[3] - CONE], a = Math.atan2(fy, fx), h = Math.atan(def.cone.spread);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, r, a - h, a + h);
        ctx.closePath();
        ctx.clip();
      }
      softGlow(cx, cy, r, th.lamp * todAmt);
      ctx.restore();
      if (beam) softGlow(cx, cy, 1.5 * TILE, th.lamp * todAmt);   // the 3x3 round the lamp itself
    } else if (th.towerLamp && !def.wall && !def.trap && !(state.rt && state.rt.off === t)) {
      softGlow(cx, cy, TOWER_GLOW_R * TILE, th.towerLamp * todAmt);
    }
  }
  if (th.crewLamp) {   // rangers on the move carry a little light
    const lit = g => softGlow(g.x * TILE, g.y * TILE, 1.2 * TILE, th.crewLamp * todAmt);
    if (state.rt) for (const list of state.rt.rangers.values()) list.forEach(lit);
    for (const [m, list] of CREWS) if (state.towers.includes(m) && isBuilt(m) && towerHp(m) > 0) for (const g of list) if (g.moving || g.fight) lit(g);
  }
  ctx.restore();
}

const TOWER_SPRITE = { cannon: "cannon_0", sniper: "drone_base" };
const UNIT_SPRITE = { hunter: "e_hunter", runner: "e_runner", porter: "e_porter", saboteur: "e_saboteur", boss: "e_boss", rover: "e_rover", medic: "e_medic", tunneler: "e_tunneler", warlord: "e_warlord" };
const UNIT_PIP = { rover: "#f59e0b", medic: "#22c55e", tunneler: "#a16207", warlord: "#a855f7" };
const ANIMALS = [
  '<svg class="w-icon" viewBox="0 0 24 16"><ellipse cx="13" cy="8" rx="8" ry="5"/><circle cx="5" cy="7" r="3.5"/><path d="M2 8q-2 4 0 6" stroke="currentColor" fill="none" stroke-width="1.6" stroke-linecap="round"/><rect x="9" y="11" width="2.4" height="4"/><rect x="16" y="11" width="2.4" height="4"/></svg>',
  '<svg class="w-icon" viewBox="0 0 24 16"><ellipse cx="12" cy="8.5" rx="8" ry="4.5"/><circle cx="19.5" cy="7.5" r="3"/><path d="M21 5.5L25 2.5L22.5 7Z"/><rect x="7" y="11" width="2.4" height="4"/><rect x="15" y="11" width="2.4" height="4"/></svg>'
];

const isHandMode = () => !state.selected || state.selected === "hand";

/* ===== Hover Inspector Tooltip ===== */
const tooltipEl = (() => {
  const el = document.createElement("div");
  el.id = "tileTooltip";
  Object.assign(el.style, {
    position: "fixed",
    zIndex: "9999",
    pointerEvents: "none",
    display: "none",
    maxWidth: "250px",
    padding: "8px 10px",
    borderRadius: "6px",
    background: "rgba(20, 25, 31, 0.94)",
    color: "#f1f5f9",
    fontFamily: "system-ui, -apple-system, sans-serif",
    fontSize: "12px",
    lineHeight: "1.4",
    boxShadow: "0 6px 18px rgba(0, 0, 0, 0.35)",
    border: "1px solid rgba(255, 255, 255, 0.14)"
  });
  document.body.appendChild(el);
  return el;
})();

/* small sources: how many uses are left while a day is running (only shown when you inspect the tile) */
const usesLeft = id => state.rt ? " (" + (state.rt.charges.get(id) || 0) + " left today)" : "";

function getTerrainInfo(x, y, id, type) {
  if (x === 0 || y === 0 || x === GRID - 1 || y === GRID - 1) {
    return {
      title: "Reserve Border",
      effect: "Outer boundary of the sanctuary. Impassable and cannot be built on."
    };
  }
  const raidedSet = state.raidedWaters || new Set();
  if (type === MOUNTAIN) return { title: "Mountain", effect: "Impassable barrier for poachers and patrol rangers. Only a lookout can be built here: longer reach, bigger blind zone." };
  if (type === MUD)      return { title: "Mud", effect: "Slows poacher movement, giving nearby patrols more time to catch them." };
  if (type === DESERT)   return { title: "Desert", effect: "Harsh heat drains poacher thirst faster as they cross." };
  if (type === SNOW)     return { title: "Snow", effect: "Freezing terrain slows poachers and drains energy faster." };
  if (type === FOREST)   return { title: "Forest", effect: "Dense woodland. Ranged shots (lookouts, net launchers, darts) can miss poachers in here. Floodlights, rangers up close and drones are not fooled." };
  if (type === RIVER)    return { title: "River", effect: "Water barrier. Poachers must route around it or use a bridge." };
  if (type === BRIDGE)   return { title: "Bridge", effect: "Chokepoint across water. Ideal spot to focus patrol coverage." };
  if (type === WATER && state.minor[id]) return { title: "Small Spring", effect: "Refills poacher water, but only " + state.minor[id] + " poachers a day" + usesLeft(id) + ". Then it is dry until tomorrow." };
  if (type === FOOD && state.minor[id]) return { title: "Berry Patch", effect: "Restores poacher rations, but only " + state.minor[id] + " poachers a day" + usesLeft(id) + ". Then it is picked clean until tomorrow." };
  if (type === WATER) {
    return raidedSet.has(id)
      ? { title: "Watering Hole (Raided)", effect: "Already raided by poachers. Wildlife population has suffered here." }
      : { title: "Watering Hole", effect: "Vital wildlife water source & poacher refill point. Defend it!" };
  }
  if (type === FOOD)     return { title: "Forage / Food Source", effect: "Restores poacher hunger if they reach it on their route." };
  return { title: "Open Savanna", effect: "Clear ground. Poachers move at normal speed; open for patrol deployment." };
}

function getTileTooltipHTML(tx, ty) {
  if (!inBounds(tx, ty)) return "";
  const id = tileId(tx, ty);
  const type = state.terrain[id];
  const sections = [];

  // 1. Placed Tower
  const tower = towerAt(tx, ty);
  if (tower) {
    const tType = tower[2];
    const def = TOWER_TYPES[tType];
    const meta = UNIT_META[tType] || { label: def.name, color: def.color, info: def.info };
    let extra = `Paid: $${tower[5] || def.cost} · Health: ${Math.round(towerHp(tower))}/${def.hp}`;
    if (!isBuilt(tower)) extra += ` · Under construction: ${Math.ceil(tower[6])} s left (sell = full refund)`;
    if (def.aim) extra += ` · Aim: ${aimOf(tower).join(", ")}`;
    sections.push(
      `<div style="margin-bottom:5px;padding-bottom:5px;border-bottom:1px solid rgba(255,255,255,0.12)">` +
      `<div style="font-weight:700;color:#93c5fd">${meta.label}</div>` +
      `<div style="color:#cbd5e1">${meta.info}</div>` +
      `<div style="color:#94a3b8;font-size:11px;margin-top:2px">${extra}</div>` +
      `</div>`
    );
  }

  // 2. Poachers on this tile (during a day)
  if (state.rt) {
    const here = {};
    for (const r of state.rt.units) {
      if (r.state !== "walk") continue;
      const t = rtTile(r);
      if (t === id) here[r.u.tr.name + " " + Math.max(0, Math.round(r.hp)) + " hp"] = 1;
    }
    const names = Object.keys(here);
    if (names.length) {
      sections.push(
        `<div style="margin-bottom:5px;padding-bottom:5px;border-bottom:1px solid rgba(255,255,255,0.12)">` +
        `<div style="font-weight:700;color:#fca5a5">${names.join(", ")}</div>` +
        `<div style="color:#cbd5e1">Trying to reach the exit or raid resources. Apprehend them before they escape.</div>` +
        `</div>`
      );
    }
  }

  // 3. Spawn Region check
  if (state.spawns && state.spawns.length && state.phase !== "home") {
    const wave = state.wave;
    const [rx, ry] = spawnInfo(wave).region;
    const inCore = tx >= rx && tx < rx + REGION_SIZE && ty >= ry && ty < ry + REGION_SIZE;
    const inMargin = tx >= rx - ZONE_MARGIN && tx < rx + REGION_SIZE + ZONE_MARGIN &&
                     ty >= ry - ZONE_MARGIN && ty < ry + REGION_SIZE + ZONE_MARGIN;
    if (inCore) {
      sections.push(
        `<div style="margin-bottom:5px;padding-bottom:5px;border-bottom:1px solid rgba(255,255,255,0.12)">` +
        `<div style="font-weight:700;color:#5eead4">Poacher Drop-Off Zone</div>` +
        `<div style="color:#cbd5e1">Poachers enter the reserve from here today. No building allowed inside.</div>` +
        `</div>`
      );
    } else if (inMargin) {
      sections.push(
        `<div style="margin-bottom:5px;padding-bottom:5px;border-bottom:1px solid rgba(255,255,255,0.12)">` +
        `<div style="font-weight:700;color:#94a3b8">Spawn Buffer Zone</div>` +
        `<div style="color:#cbd5e1">Restricted perimeter around the drop-off zone.</div>` +
        `</div>`
      );
    }
  }

  // 4. Terrain & Patrol Coverage
  const terrain = getTerrainInfo(tx, ty, id, type);
  const danger = dangerMap(state.towers)[id] || 0;
  const covText = danger > 0
    ? `<div style="color:#60a5fa;font-size:11px;margin-top:3px">Patrol Coverage: Level ${danger} (poachers take capture pressure here)</div>`
    : "";
  const zoneText = state.protect[id] && !isSolid(type)
    ? `<div style="color:#5eead4;font-size:11px;margin-top:3px">No-build zone: keep patrols away from waterholes and caches.</div>`
    : "";

  sections.push(
    `<div>` +
    `<div style="font-weight:700;color:#f8fafc">${terrain.title} <span style="font-weight:400;color:#64748b">(${tx}, ${ty})</span></div>` +
    `<div style="color:#cbd5e1">${terrain.effect}</div>` +
    covText + zoneText +
    `</div>`
  );

  return sections.join("");
}

let tipTile = -1, tipAt = 0;
function updateTooltip(e) {
  if (state.phase === "home" || cam.dragging || !isHandMode()) {
    tooltipEl.style.display = "none";
    return;
  }
  const rect = canvas.getBoundingClientRect();
  const tx = Math.floor(((e.clientX - rect.left) / rect.width) * GRID);
  const ty = Math.floor(((e.clientY - rect.top) / rect.height) * GRID);
  if (!inBounds(tx, ty)) {
    tooltipEl.style.display = "none";
    return;
  }

  const now = performance.now(), tid = ty * GRID + tx;
  if (tid !== tipTile || now - tipAt > 250) {   // rebuild only when the tile changes (or a few times a second for live poacher info)
    tipTile = tid; tipAt = now;
    tooltipEl.innerHTML = getTileTooltipHTML(tx, ty);
  }
  tooltipEl.style.display = "block";

  const pad = 14;
  let left = e.clientX + pad;
  let top = e.clientY + pad;
  if (left + tooltipEl.offsetWidth > window.innerWidth - 8) left = e.clientX - tooltipEl.offsetWidth - pad;
  if (top + tooltipEl.offsetHeight > window.innerHeight - 8) top = e.clientY - tooltipEl.offsetHeight - pad;
  tooltipEl.style.left = Math.max(8, left) + "px";
  tooltipEl.style.top = Math.max(8, top) + "px";
}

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
  requestAnimationFrame(() => positionInspect());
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
    tooltipEl.style.display = "none";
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

  // Block placement clicks when panning OR when using the Hand / Inspect tool
  canvas.addEventListener("click", e => {
    if (cam.moved || (isHandMode() && !state.aiming)) {
      const dragged = cam.moved;
      e.stopImmediatePropagation();
      e.preventDefault();
      cam.moved = false;
      if (!dragged && state.phase !== "home" && state.phase !== "over") {
        const [x, y] = tileFromEvent(e);
        openInspect(x, y);
      }
    }
  }, true);

  canvas.addEventListener("mousemove", updateTooltip);
  canvas.addEventListener("mouseleave", () => { tooltipEl.style.display = "none"; });

  vp.addEventListener("wheel", e => {
    e.preventDefault();
    tooltipEl.style.display = "none";

    // Pinch (trackpad) or Ctrl/Cmd + scroll (mouse) -> zoom around the cursor
    if (e.ctrlKey || e.metaKey) {
      applyZoom(cam.zoom * Math.exp(-e.deltaY * 0.01), e.clientX, e.clientY);
      return;
    }

    // Everything else pans (shift + wheel pans sideways)
    const unit = e.deltaMode === 1 ? 32 : 1;
    const dx = e.deltaX * unit, dy = e.deltaY * unit;
    if (e.shiftKey && !dx) vp.scrollLeft += dy;
    else { vp.scrollLeft += dx; vp.scrollTop += dy; }
  }, { passive: false });

  // Safari trackpad pinch (it uses gesture events instead of ctrl+wheel)
  let gestureStart = 1;
  vp.addEventListener("gesturestart", e => { e.preventDefault(); gestureStart = cam.zoom; });
  vp.addEventListener("gesturechange", e => { e.preventDefault(); applyZoom(gestureStart * e.scale, e.clientX, e.clientY); });
  vp.addEventListener("gestureend", e => e.preventDefault());

  window.addEventListener("keydown", e => {
    if (state.phase === "home") return;
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;

    // Space -> back out of whatever is open, and switch to Inspect mode (no tower selected)
    if (e.code === "Space") {
      e.preventDefault();                                   // no page scroll
      if (document.activeElement && document.activeElement.tagName === "BUTTON") document.activeElement.blur();   // no "click" on a focused button
      if (typeof paused !== "undefined" && paused) { setPaused(false); return; }
      state.aiming = null;
      hideTowerInfo();
      closeInspect();
      state.selected = "hand";
      draw();
      return;
    }

    // 1..6 -> patrol units
    // Shift+1, Shift+2, ... switch the shop tab (Towers, Support, ...)
    if (e.shiftKey && /^Digit[1-9]$/.test(e.code)) {
      const tb = document.querySelectorAll("#shopTabs .shop-tab")[+e.code.slice(5) - 1];
      if (tb) { shopTab = tb.dataset.tab; applyShopTab(); }
      return;
    }
    const towerIds = shopInTab(shopTab);
    const idx = parseInt(e.key, 10) - 1;
    if (idx >= 0 && idx < towerIds.length) {
      state.selected = towerIds[idx];
      draw();
      return;
    }

    const step = 48;
    if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") vp.scrollTop -= step;
    else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") vp.scrollTop += step;
    else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") vp.scrollLeft -= step;
    else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") vp.scrollLeft += step;
    else if (e.key === "+" || e.key === "=") applyZoom(cam.zoom * 1.15);
    else if (e.key === "-") applyZoom(cam.zoom / 1.15);
  });

  window.addEventListener("keyup", e => {
    if (e.code === "Space" && state.phase !== "home" && e.target.tagName !== "INPUT" && e.target.tagName !== "TEXTAREA") e.preventDefault();
  });

  const zin = $("zoomInBtn"), zout = $("zoomOutBtn"), cspawn = $("centerSpawnBtn"), reset = $("resetViewBtn");
  if (zin) zin.onclick = () => applyZoom(cam.zoom * 1.2);
  if (zout) zout.onclick = () => applyZoom(cam.zoom / 1.2);
  if (reset) reset.onclick = fitMapToScreen;
  if (cspawn) cspawn.onclick = () => {
    if (state.spawns && state.spawns.length) {
      const [rx, ry] = spawnInfo(state.wave).region;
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

/* the stretches of each hidden route that a camera trap has revealed today */
function drawSeenRoutes(rt) {
  rt.plan.routes.forEach((route, i) => {
    const seen = rt.reveal[i];
    let from = -1;
    for (let k = 0; k <= seen.length; k++) {
      if (k < seen.length && seen[k]) { if (from < 0) from = k; }
      else if (from >= 0) { strokePath(route.path.slice(from, k), SQUAD_COLORS[i], 2, [4, 2]); from = -1; }
    }
  });
}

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
function drawTerrain() {
  TerrainArt.draw(ctx);
}

function drawBorder() {
  for (let i = 1; i < GRID - 1; i++) {
    SPRITES.draw(ctx, "border", i * TILE, 0, TILE);
    SPRITES.draw(ctx, "border", i * TILE, (GRID - 1) * TILE, TILE);
    SPRITES.draw(ctx, "borderV", 0, i * TILE, TILE);
    SPRITES.draw(ctx, "borderV", (GRID - 1) * TILE, i * TILE, TILE);
  }
  SPRITES.draw(ctx, "borderCorner", 0, 0, TILE);
  SPRITES.draw(ctx, "borderCorner", (GRID - 1) * TILE, 0, TILE);
  SPRITES.draw(ctx, "borderCorner", 0, (GRID - 1) * TILE, TILE);
  SPRITES.draw(ctx, "borderCorner", (GRID - 1) * TILE, (GRID - 1) * TILE, TILE);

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
  const wave = state.wave;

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

  // a standing camera trap also shows where the poachers will be dropped off next
  const next = state.spawns[wave + 1];
  if (next && state.towers.some(t => TOWER_TYPES[t[2]].camera && isBuilt(t) && towerHp(t) > 0)) {
    const [mx, my, mw, mh] = box(next.region, 0);
    ctx.fillStyle = "rgba(251, 191, 36, 0.14)";
    ctx.fillRect(mx, my, mw, mh);
    ctx.setLineDash([3, 2]);
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(mx + 0.5, my + 0.5, mw - 1, mh - 1);
    ctx.setLineDash([]);
    drawPixelText("-" + (wave + 2) + "d", mx + 3, my + 3, "#fde047");
  }
}

/* 3 build layers: 1 foundation, 2 scaffold with a ghost of the patrol, 3 nearly done (more beams, stronger ghost) */
/* 3x5 pixel digits (row-major, 1 = lit), drawn with fillRect so they stay crisp at any zoom */
const PIXEL_FONT = {
  "0": "111101101101111", "1": "010110010010111", "2": "111001111100111", "3": "111001111001111",
  "4": "101101111001001", "5": "111100111001111", "6": "111100111101111", "7": "111001001001001",
  "8": "111101111101111", "9": "111101111001111", "s": "011100111001110", "d": "001001111101111", "-": "000000111000000"
};
function drawPixelText(text, x, y, color) {
  ctx.fillStyle = color;
  let px = x;
  for (const ch of text) {
    const g = PIXEL_FONT[ch];
    if (g) for (let i = 0; i < 15; i++) if (g[i] === "1") ctx.fillRect(px + i % 3, y + Math.floor(i / 3), 1, 1);
    px += 4;
  }
}

function drawConstruction(t, x, y, f, stage) {
  const T = TILE * sizeOf(t[2]);
  ctx.fillStyle = "rgba(120, 90, 60, 0.55)";
  ctx.fillRect(x + 1, y + 1, T - 2, T - 2);
  ctx.strokeStyle = "#e7c98f";
  ctx.lineWidth = 1;
  if (stage === 0) {
    ctx.setLineDash([2, 2]);
    ctx.strokeRect(x + 2.5, y + 2.5, T - 5, T - 5);
    ctx.setLineDash([]);
    ctx.fillStyle = "#e7c98f";
    for (const [cx, cy] of [[2, 2], [T - 4, 2], [2, T - 4], [T - 4, T - 4]]) ctx.fillRect(x + cx, y + cy, 2, 2);
  } else {
    ctx.strokeRect(x + 2.5, y + 2.5, T - 5, T - 5);
    ctx.beginPath();
    ctx.moveTo(x + 2.5, y + T / 2); ctx.lineTo(x + T - 2.5, y + T / 2);
    if (stage === 2) { ctx.moveTo(x + 2.5, y + 2.5); ctx.lineTo(x + T - 2.5, y + T - 2.5); ctx.moveTo(x + T - 2.5, y + 2.5); ctx.lineTo(x + 2.5, y + T - 2.5); }
    ctx.stroke();
  }
  // progress bar below the tile, wider than the tile, in 3 segments
  const bx = x - 2, bw = T + 4, by = y + T + 1;
  ctx.fillStyle = "#06090a";
  ctx.fillRect(bx - 1, by - 1, bw + 2, 7);
  ctx.fillStyle = "#3a4540";
  ctx.fillRect(bx, by, bw, 5);
  ctx.fillStyle = stage === 0 ? "#fbbf24" : stage === 1 ? "#facc15" : "#a3e635";
  ctx.fillRect(bx, by, Math.round(bw * f), 5);
  ctx.fillStyle = "#06090a";
  ctx.fillRect(bx + Math.round(bw / 3), by, 1, 5);
  ctx.fillRect(bx + Math.round(bw * 2 / 3), by, 1, 5);

  // time chip above the tile: dark plate, big white digits
  const label = Math.ceil(t[6]) + "s", cw = label.length * 4 - 1 + 4, cx = Math.round(x + T / 2 - cw / 2), cy = y - 11;
  ctx.fillStyle = "#06090a";
  ctx.fillRect(cx - 1, cy - 1, cw + 2, 11);
  ctx.fillStyle = "#1f2a26";
  ctx.fillRect(cx, cy, cw, 9);
  drawPixelText(label, cx + 2, cy + 2, "#ffffff");
}

function drawTower(t, disabled) {
  const type = t[2];
  const def = TOWER_TYPES[type];
  const x = t[0] * TILE, y = t[1] * TILE;

  const building = !isBuilt(t), f = buildFrac(t), stage = f < 1 / 3 ? 0 : f < 2 / 3 ? 1 : 2;
  if (building) ctx.globalAlpha = stage === 0 ? 0 : stage === 1 ? 0.35 : 0.7;
  const S = TILE * sizeOf(type);
  SPRITES.draw(ctx, def.bridge ? "drawbridge" + (isGateOpen(t) ? "_open" : "") + (bridgeVertical(t[0], t[1]) ? "" : "_h") : TOWER_SPRITE[type] || type, x, y, S);
  ctx.globalAlpha = 1;
  if (building) { drawConstruction(t, x, y, f, stage); return; }
  if (type === "sniper") {
    const list = state.rt && state.rt.drones.get(t);
    if (!list || list.some(d => d.state === "dock")) SPRITES.draw(ctx, "drone_small", x, y - 1, TILE);
  }

  if (disabled) {
    ctx.fillStyle = "rgba(20, 26, 36, 0.55)";
    ctx.fillRect(x + 1, y + 1, S - 2, S - 2);
  }
  const ups = lvDmg(t) + lvSpd(t) - 2;
  if (ups > 0) {
    const label = String(ups), w = label.length * 4 + 1;
    ctx.fillStyle = attackers(t) > 1 ? "rgba(126, 34, 206, 0.85)" : "rgba(0, 0, 0, 0.6)";
    ctx.fillRect(x + TILE - w - 1, y + 1, w + 1, 7);
    drawPixelText(label, x + TILE - w, y + 2, "#fde68a");
  }
  const hp = towerHp(t);
  if (def.wall || def.wear || hp < def.hp) {
    ctx.fillStyle = "#1e242b";
    ctx.fillRect(x + 1, y + S - 3, S - 2, 2);
    ctx.fillStyle = hp / def.hp > 0.5 ? "#2ecc71" : "#e67e22";
    ctx.fillRect(x + 1, y + S - 3, Math.round((S - 2) * Math.max(0, hp) / def.hp), 2);
  }
  if ((t[11] || 0) > 0) {   // sandbag shield: a light outline and a thin bar along the top
    const sh = TOWER_TYPES.shell.shield;
    ctx.strokeStyle = "rgba(201, 178, 122, 0.95)";
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, S - 1, S - 1);
    ctx.fillStyle = "#1e242b";
    ctx.fillRect(x + 1, y + 1, S - 2, 2);
    ctx.fillStyle = "#f4c985";
    ctx.fillRect(x + 1, y + 1, Math.round((S - 2) * Math.min(1, t[11] / sh)), 2);
  }
  if (def.lab) drawLabStatus(x, y, S);
}

function drawLabStatus(x, y, S) {
  const act = state.research.active, text = act.length ? act.map(a => researchDaysLeft(a) + "d").join(" ") : "-", w = text.length * 4 + 14;
  const cx = Math.round(x + S / 2 - w / 2), cy = y - 11;
  ctx.fillStyle = "#06090a";
  ctx.fillRect(cx - 1, cy - 1, w + 2, 11);
  ctx.fillStyle = act.length ? "#4c3a8a" : "#1f2a26";
  ctx.fillRect(cx, cy, w, 9);
  ctx.fillStyle = act.length ? "#ddd6fe" : "#6b7680";
  ctx.fillRect(cx + 2, cy + 2, 3, 5);
  ctx.fillRect(cx + 1, cy + 6, 5, 1);
  drawPixelText(text, cx + 9, cy + 2, "#ffffff");
}

let protectLayer = null, protectFor = null;
function drawProtectedZones() {
  if (protectFor !== state.protect) {
    protectFor = state.protect;
    protectLayer = document.createElement("canvas");
    protectLayer.width = protectLayer.height = BASE_PX;
    const g = protectLayer.getContext("2d");
    g.fillStyle = "rgba(61, 165, 217, 0.11)";
    for (let id = 0; id < CELLS; id++) {
      if (state.protect[id] && !isSolid(state.terrain[id])) g.fillRect(tileX(id) * TILE, tileY(id) * TILE, TILE, TILE);
    }
  }
  ctx.drawImage(protectLayer, 0, 0);
}

/* fills the aim zone tile by tile and traces a crisp 1px edge around the outside */
function drawAimShape(ax, ay, fill, edge) {
  ctx.fillStyle = fill;
  for (const [dx, dy] of AIM_TILES) {
    const x = ax + dx, y = ay + dy;
    if (inBounds(x, y)) ctx.fillRect(x * TILE, y * TILE, TILE, TILE);
  }
  ctx.fillStyle = edge;
  for (const [dx, dy] of AIM_TILES) {
    const x = ax + dx, y = ay + dy;
    if (!inBounds(x, y)) continue;
    const px = x * TILE, py = y * TILE, key = dx * 64 + dy;
    if (!AIM_SET.has(key - 1))  ctx.fillRect(px, py, TILE, 1);
    if (!AIM_SET.has(key + 1))  ctx.fillRect(px, py + TILE - 1, TILE, 1);
    if (!AIM_SET.has(key - 64)) ctx.fillRect(px, py, 1, TILE);
    if (!AIM_SET.has(key + 64)) ctx.fillRect(px + TILE - 1, py, 1, TILE);
  }
}

function drawAimGuide() {
  const t = state.aiming;
  if (!t) return;
  if (!state.towers.includes(t)) { state.aiming = null; return; }
  ctx.fillStyle = "rgba(251, 191, 36, 0.12)";
  for (const [dx, dy] of FT[t[2]][0].list) {
    const x = t[0] + dx, y = t[1] + dy;
    if (inBounds(x, y)) ctx.fillRect(x * TILE, y * TILE, TILE, TILE);
  }
  if (!state.hover) return;
  const [hx, hy] = state.hover, ok = aimInRange(t, hx, hy);
  drawAimShape(hx, hy, ok ? "rgba(251, 191, 36, 0.25)" : "rgba(248, 113, 113, 0.2)", ok ? "#fde68a" : "#f87171");
}

function drawAimZones() {
  for (const t of state.towers) {
    if (!TOWER_TYPES[t[2]].aim || towerHp(t) <= 0) continue;
    if (t !== inspectTower && t !== state.aiming) continue;
    const [ax, ay] = aimOf(t), cx = (ax + 0.5) * TILE, cy = (ay + 0.5) * TILE;
    drawAimShape(ax, ay, "rgba(251, 191, 36, 0.16)", state.aiming === t ? "#fde68a" : "rgba(251, 191, 36, 0.8)");
    ctx.strokeStyle = "rgba(251, 191, 36, 0.7)";
    ctx.lineWidth = 0.75;
    ctx.beginPath(); ctx.moveTo((t[0] + 0.5) * TILE, (t[1] + 0.5) * TILE); ctx.lineTo(cx, cy); ctx.stroke();
  }
}

function drawRanger(g, kind = "ranger") {
  const name = g.fight ? kind + "Fight" : g.moving ? (Math.floor(g.anim * 4) % 2 ? kind + "A" : kind + "B") : kind;
  const img = SPRITES.cache[name];
  if (!img) return;
  const cx = Math.round(g.x * TILE), py = Math.round(g.y * TILE - TILE / 2) - 1;
  if ((g.face || 1) < 0) {
    ctx.save();
    ctx.translate(cx, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(img, -TILE / 2, py, TILE, TILE);
    ctx.restore();
  } else {
    ctx.drawImage(img, cx - TILE / 2, py, TILE, TILE);
  }
  if (g.fight && g.cool > RT_TOWER.post.cd - 0.08) {
    ctx.fillStyle = "#fef08a";
    ctx.fillRect(g.face < 0 ? cx - TILE / 2 : cx + TILE / 2 - 2, py + 8, 2, 3);
  }
}

function drawDrones(rt) {
  const T = TILE, lock = RT_TOWER.sniper.lock;
  for (const [t, list] of rt.drones) for (const d of list) {
    if (!state.towers.includes(t) || towerHp(t) <= 0 || d.state === "dock") continue;
    const hover = d.state === "lock" ? 5 + Math.sin(rt.t * 10) : 6;
    const x = Math.round(d.x * T - T / 2), y = Math.round(d.y * T - T / 2);
    ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
    ctx.fillRect(x + 4, y + 11, 8, 3);
    if (d.state === "lock" && d.tgt) {
      const p = 1 - d.timer / lock, s = Math.round(9 - 4 * p);
      const bx = Math.round(d.tgt.x * T), by = Math.round(d.tgt.y * T);
      ctx.fillStyle = p > 0.75 ? "#fef08a" : "#f87171";
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const cx = bx + sx * s, cy = by + sy * s;
        ctx.fillRect(sx > 0 ? cx - 3 : cx, cy, 3, 1);
        ctx.fillRect(cx, sy > 0 ? cy - 3 : cy, 1, 3);
      }
    }
    SPRITES.draw(ctx, "drone_small", x, y - hover, T);
  }
}

/* ranger-station crews walking out to repair; hidden while they stand at the station */
function drawCrews() {
  for (const [m, list] of CREWS) {
    if (!state.towers.includes(m) || towerHp(m) <= 0 || !isBuilt(m)) continue;
    for (const g of list) {
      if (!g.moving && !g.fight && Math.hypot(g.x - m[0] - 0.5, g.y - m[1] - 0.5) < 0.3) continue;
      drawRanger(g, "crew");
    }
  }
}

/* the river the dock's boat can sail on (connected water, bridges included), as a lighter wash on those tiles */
function drawDockZone(x, y, def) {
  ctx.fillStyle = "rgba(125, 211, 252, 0.38)";
  for (const id of waterZone(x, y, def.range * (FT === FOG_FOOT ? WEATHER.fog.range : 1))) ctx.fillRect(tileX(id) * TILE, tileY(id) * TILE, TILE, TILE);
}

/* the patrol boats: sailing during a day, parked at the dock's water before that */
function drawBoats(rt) {
  const time = rt ? rt.t : performance.now() / 1000;
  for (const t of state.towers) {
    const def = TOWER_TYPES[t[2]];
    if (!def.wet || !isBuilt(t) || towerHp(t) <= 0 || (rt && rt.off === t)) continue;
    let list = rt && rt.boats.get(t);
    if (!list || !list.length) {
      const zone = walkZone(t[0], t[1], def.range * (FT === FOG_FOOT ? WEATHER.fog.range : 1), true);
      if (!zone.list.length) continue;
      list = [{ x: tileX(zone.home) + 0.5, y: tileY(zone.home) + 0.5, face: 1, fight: false }];
    }
    for (const g of list) {
      const px = Math.round((g.x - 0.5) * TILE), py = Math.round((g.y - 0.5) * TILE + Math.sin(time * 3 + t[0] + g.x) * 0.8);
      if (g.face < 0) { ctx.save(); ctx.translate(px + TILE, py); ctx.scale(-1, 1); SPRITES.draw(ctx, "boat", 0, 0, TILE); ctx.restore(); }
      else SPRITES.draw(ctx, "boat", px, py, TILE);
      if (g.fight) { ctx.fillStyle = "#fef08a"; ctx.fillRect(g.face < 0 ? px - 1 : px + TILE - 1, py + 5, 2, 2); }
    }
  }
}

function drawRangers(rt) {
  for (const [t, list] of rt.rangers) {
    if (!state.towers.includes(t) || towerHp(t) <= 0 || rt.off === t) continue;
    for (const g of list) drawRanger(g);
  }
}

function drawPreview() {
  if (state.aiming) return;
  if (!state.hover || state.phase === "home" || state.phase === "over" || state.phase === "idle") return;
  const [hx, hy] = state.hover;

  if (isHandMode()) {
    ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(hx * TILE + 0.5, hy * TILE + 0.5, TILE - 1, TILE - 1);
    return;
  }

  const type = state.selected, def = TOWER_TYPES[type];
  if (!def) return;
  if (def.shell) {   // the sandbag shield goes onto an existing patrol: outline the one under the cursor
    const under = towerAt(hx, hy), good = shieldable(under) && state.gold >= towerPrice(type);
    ctx.strokeStyle = good ? "#f4c985" : "#c0392b";
    ctx.lineWidth = 1.5;
    const n = under ? sizeOf(under[2]) : 1;
    ctx.strokeRect((under ? under[0] : hx) * TILE + 0.5, (under ? under[1] : hy) * TILE + 0.5, TILE * n - 1, TILE * n - 1);
    return;
  }
  const meta = UNIT_META[type] || { color: def.color };
  const [ox, oy] = originFor(type, hx, hy), size = sizeOf(type);
  const okSpot = canPlace(type, ox, oy) &&
                 state.gold >= towerPrice(type) &&
                 !(def.max && ownedCount(state.towers, type) >= def.max);

  ctx.fillStyle = okSpot ? "rgba(43, 108, 176, 0.26)" : "rgba(192, 57, 43, 0.28)";
  for (const [dx, dy] of size > 1 ? footTiles(type, 0, 0) : FT[type][footFor(type, hx, hy, state.dir)].list) {
    const tx = ox + dx, ty = oy + dy;
    if (!inBounds(tx, ty)) continue;
    ctx.fillRect(tx * TILE, ty * TILE, TILE, TILE);
    if (okSpot && def.shape === "forward") {
      ctx.strokeStyle = "rgba(217, 119, 6, 0.5)";
      ctx.lineWidth = 1;
      ctx.strokeRect(tx * TILE + 2.5, ty * TILE + 2.5, TILE - 5, TILE - 5);
    }
  }
  if (def.wet && okSpot) drawDockZone(hx, hy, def);   // the water its boat will patrol
  ctx.strokeStyle = okSpot ? meta.color : "#c0392b";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(ox * TILE + 0.5, oy * TILE + 0.5, TILE * size - 1, TILE * size - 1);
}

const SHOT_COLOR = { post: "#93c5fd", watch: "#5eead4", cannon: "#fbbf24", sniper: "#22d3ee", tranq: "#c4b5fd", dock: "#7dd3fc", marker: "#f87171" };

function drawEnemies(rt) {
  const T = TILE, f = charTint();
  // badges where poachers were stopped
  for (const r of rt.units) {
    if (r.state !== "dead") continue;
    const tile = r.path[r.deadIdx];
    drawTinted(r.cause === "tower" ? "caught" : "aborted", tileX(tile) * T, tileY(tile) * T, T);
  }
  // walking poachers, drawn at their smooth position with a health bar
  for (const r of rt.units) {
    if (r.state !== "walk") continue;
    const px = (r.x - 0.5) * T, py = (r.y - 0.5) * T;
    const bob = r.blocked ? 0 : (Math.floor(rt.t * 6 + r.i) % 2 ? -1 : 0);
    const th = DAY_THEME[state.depth];
    if (th && th.charLamp && todAmt > 0.001) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      softGlow(px + T / 2, py + T / 2 + bob, 1.3 * T, th.charLamp * todAmt);
      ctx.restore();
    }
    drawTinted(UNIT_SPRITE[r.u.trait], px, py + bob, T);
    if (UNIT_PIP[r.u.trait]) { ctx.fillStyle = tcol(f, "#06090a"); ctx.fillRect(px + 1, py + 2, 5, 5); ctx.fillStyle = tcol(f, UNIT_PIP[r.u.trait]); ctx.fillRect(px + 2, py + 3, 3, 3); }
    if (r.flash > 0) { ctx.fillStyle = "rgba(255, 90, 90, 0.4)"; ctx.fillRect(px + 3, py + 3, T - 6, T - 6); }
    if (r.mark > 0) { ctx.strokeStyle = tcol(f, "#ef4444"); ctx.lineWidth = 1; ctx.strokeRect(px + 1.5, py + 1.5, T - 3, T - 3); }   // marked by a marker gun
    // bars wider than the sprite and outlined: health on top, water (left half) and rations (right half) below
    const bw = T + 4, bx = px - 2, by = py - 9, frac = Math.max(0, r.hp / r.u.health);
    const wf = Math.max(0, r.th) / THIRST_MAX, rf = Math.max(0, r.hu) / HUNGER_MAX, half = bw / 2;
    ctx.fillStyle = tcol(f, "#06090a");
    ctx.fillRect(bx - 1, by - 1, bw + 2, 5);
    ctx.fillRect(bx - 1, by + 4, bw + 2, 5);
    ctx.fillStyle = tcol(f, "#3a4540");
    ctx.fillRect(bx, by, bw, 3);
    ctx.fillRect(bx, by + 5, bw, 3);
    ctx.fillStyle = tcol(f, frac > 0.5 ? "#4ade80" : frac > 0.25 ? "#fb923c" : "#f87171");
    ctx.fillRect(bx, by, Math.round(bw * frac), 3);
    ctx.fillStyle = tcol(f, "#38bdf8");
    ctx.fillRect(bx, by + 5, Math.round((half - 0.5) * wf), 3);
    ctx.fillStyle = tcol(f, "#fbbf24");
    ctx.fillRect(bx + half + 0.5, by + 5, Math.round((half - 0.5) * rf), 3);
    ctx.fillStyle = tcol(f, "#06090a");
    ctx.fillRect(bx + half - 0.5, by + 5, 1, 3);
    if (r.blocked) { ctx.fillStyle = tcol(f, "#fde68a"); ctx.fillRect(px + T - 4, py + 2, 2, 2); }
    if (r.tranq > 0) { ctx.fillStyle = tcol(f, "#06090a"); ctx.fillRect(px + T - 6, py + 5, 5, 5); ctx.fillStyle = tcol(f, "#a78bfa"); ctx.fillRect(px + T - 5, py + 6, 3, 3); }   // tranquilized
    if (r.net > 0) { ctx.fillStyle = tcol(f, "#06090a"); ctx.fillRect(px + 1, py + T - 6, 5, 5); ctx.fillStyle = tcol(f, "#c9a66b"); ctx.fillRect(px + 2, py + T - 5, 3, 3); }   // netted
  }
  drawRangers(rt);
  drawDrones(rt);
  // projectiles
  for (const sh of rt.shots) {
    ctx.strokeStyle = SHOT_COLOR[sh.type] || "#fff";
    ctx.fillStyle = ctx.strokeStyle;
    ctx.lineWidth = sh.type === "sniper" ? 1.5 : 1;
    ctx.beginPath();
    ctx.moveTo(sh.ox * T, sh.oy * T);
    ctx.lineTo(sh.x * T, sh.y * T);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(sh.x * T, sh.y * T, sh.type === "cannon" ? 2.5 : 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // impact rings and floating damage
  for (const f of rt.fx) {
    if (f.k === "ring") {
      const life = f.age / 0.3;
      ctx.strokeStyle = `rgba(251, 191, 36, ${1 - life})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(f.x * T, f.y * T, f.r * T * (0.4 + 0.6 * life), 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.globalAlpha = Math.max(0, 1 - f.age / 0.8);
      ctx.font = "bold 7px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#fff";
      ctx.strokeStyle = "#1e242b";
      ctx.lineWidth = 2;
      const ty = f.y * T - f.age * 12;
      ctx.strokeText(f.text, f.x * T, ty);
      ctx.fillText(f.text, f.x * T, ty);
      ctx.globalAlpha = 1;
    }
  }
}

/* ===== Patrol Shop & Wildlife HUD ===== */
const DIR_LABELS = ["↑", "→", "↓", "←"];

/* ===== Tower icons + (!) status card ===== */
const SHOP_SPRITE = { post: "post", watch: "watch", cannon: "cannon_0", sniper: "sniper", wall: "wall", medic: "medic", tranq: "tranq", light: "light", center: "center", lab: "lab_icon", nettrap: "nettrap", spiketrap: "spiketrap", dock: "dock", shell: "shell", drawbridge: "drawbridge", radio: "radio", camera: "camera", nursery: "nursery", marker: "marker" };
const trapRows = def => def.net
  ? [["Use", "One use"], ["Slow", Math.round((1 - NET_TRAP.slow) * 100) + "% for " + NET_TRAP.time + " s"], ["Catches", "Up to " + NET_TRAP.max + " poachers within " + NET_TRAP.radius + " tiles"], ["Note", "Goes on their path, bridges too"]]
  : [["Damage", def.dmg + " to each poacher that steps on it"], ["Wear", def.wear + " hp lost per damage dealt"], ["Note", "Goes on their path. Ranger stations repair it"]];

const infoEl = (() => {
  const el = document.createElement("div");
  el.id = "towerInfo";
  el.hidden = true;
  document.body.appendChild(el);
  return el;
})();
let infoFor = null;

function hideTowerInfo() { infoEl.hidden = true; infoFor = null; infoPinned = false; }

function towerStats(id) {
  const def = TOWER_TYPES[id], owned = ownedCount(state.towers, id);
  const rows = [["Cost", "$" + towerPrice(id)], ["Build time", buildTimeOf(id) + " s"], ["Health", def.hp + " hp"]];
  if (def.bridge) rows.push(["Gate", "Click it (or C) to open or close, free"], ["Closed", "Poachers must cut through; boats and rangers can't pass"], ["Open", "Boats, rangers and poachers pass"], ["Build on", "A bridge"], ["Note", "Bridges stop patrol boats unless their drawbridge is open"]);
  else if (def.radio) rows.push(["Boost", "+" + Math.round(RADIO.rate * 100) + "% fire rate"], ["Range", RADIO.range + " tiles"], ["Stacking", "One bonus per patrol"], ["Note", "Fragile: saboteurs go for it"]);
  else if (def.camera) rows.push(["Circle mode", def.range + " tile radius"], ["Beam mode", def.cone.range + " tile cone (R rotates)"], ["Switch", "C, or click the built camera"], ["Reveals", "The AI's route where poachers pass, " + CAMERA.ahead + " tiles ahead"], ["Also", "Shows the next drop-off zone"]);
  else if (def.nursery) rows.push(["Heals", "1 wildlife every " + NURSERY.days + " days"], ["Limit", String(def.max)], ["Note", "Counts only while it stands"]);
  else if (def.mark) rows.push(["Damage", RT_TOWER[id].dmg + " every " + RT_TOWER[id].cd + " s"], ["Mark", "+" + Math.round(MARK.bonus * 100) + "% damage from everything for " + MARK.time + " s"], ["Range", def.range + " tiles"], ["Note", "Picks poachers that aren't marked yet"]);
  else if (def.shell) rows.push(["Shield", def.shield + " damage soaked"], ["Use", "Click one of your patrols"], ["Limit", "One per patrol"], ["Note", "Top up a damaged shield for part of the price"]);
  else if (def.wall) rows.push(["Effect", "Must be cut through"]);
  else if (def.trap) rows.push(...trapRows(def));
  else if (def.crew) rows.push(["Repairs", STATION.rate + " hp/s per ranger"], ["Rangers", String(STATION.crew)], ["Work area", def.range + " tiles"], ["Note", "Walks there on foot: slow, can't cross water or mountains"]);
  else if (def.light) rows.push(["Circle mode", def.range + " tile radius"], ["Beam mode", def.cone.range + " tile cone (R rotates)"], ["Switch", "C, or click the built lamp"], ["Effect", "No forest cover for poachers inside"]);
  else if (def.lab) rows.push(["Research", "Permanent upgrades"], ["Cost", "Days, not money"], ["Limit", "One per reserve"], ["Note", "Progress only counts while it stands"]);
  else if (def.income) rows.push(["Income", "+$" + def.income + " per day"], ["Note", "Fragile: keep it behind your patrols"]);
  else if ((RT_TOWER[id] || {}).slow) rows.push(["Damage", RT_TOWER[id].dmg + " every " + RT_TOWER[id].cd + " s"], ["Line", def.length + " tiles in front, pierces (R rotates)"], ["Slow", Math.round((1 - TRANQ.slow) * 100) + "% for " + TRANQ.time + " s"], ["Note", "Darts can miss in forest"]);
  else if (def.single) rows.push(["Strike", RT_TOWER[id].dmg + " damage after a " + RT_TOWER[id].lock + " s lock-on"], ["Target", "The tankiest poacher in range"], ["Range", def.range + " tiles"], ["Rearm", RT_TOWER[id].cd + " s once the drone is home"]);
  else if (def.aim) rows.push(["Damage", RT_TOWER[id].dmg + " every " + RT_TOWER[id].cd + " s (splash)"], ["Launch range", def.range + " tiles"], ["Target zone", AIM_R + " tile radius, you aim it"], ["Note", "Far shots can miss"]);
  else if (def.wet) rows.push(["Boat", "Sails the connected river within " + def.range + " tiles; a bridge stops it unless its drawbridge is open"], ["Guns", "Front and back: up to 2 targets"], ["Damage", RT_TOWER[id].dmg + " every " + RT_TOWER[id].cd + " s per gun"], ["Fight reach", BOAT.reach + " tiles from the boat"], ["Build on", "The riverbank"]);
  else if ((RT_TOWER[id] || {}).roam) rows.push(["Damage", RANGER.count + " rangers × " + RT_TOWER[id].dmg + " every " + RT_TOWER[id].cd + " s"], ["Patrol area", def.range + " tiles"], ["Fight reach", RANGER.reach + " tiles"]);
  else if (def.hole) rows.push(["Damage", RT_TOWER[id].dmg + " every " + RT_TOWER[id].cd + " s"], ["Target", "Closest to the exit"], ["Range", def.range + " tiles"], ["Blind zone", def.hole + " tiles"], ...(def.high ? [["On a mountain", Math.round(def.range * def.high.range) + " tiles, blind zone " + def.hole * def.high.hole]] : []));
  else rows.push(["Damage", RT_TOWER[id].dmg + " every " + RT_TOWER[id].cd + " s"], ["Target", "Closest to the exit"], ["Range", def.range + " tiles"]);
  rows.push(def.max ? ["Built", owned + " / " + def.max] : ["Built", String(owned)]);
  return rows;
}

let infoPinned = false;   // opened with the little "i": stays until you click elsewhere. Hovering a card shows it only while you point at it.
function showTowerInfo(id, anchor, hover) {
  if (!hover && infoFor === id && !infoEl.hidden && infoPinned) { hideTowerInfo(); return; }
  if (hover && infoPinned) return;
  infoPinned = !hover;
  const meta = UNIT_META[id] || { label: TOWER_TYPES[id].name, info: TOWER_TYPES[id].info };
  infoEl.innerHTML = `<h4>${meta.label}</h4><p>${meta.info}</p>` +
    towerStats(id).map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join("");
  infoEl.hidden = false;
  infoFor = id;
  const r = anchor.getBoundingClientRect(), w = infoEl.offsetWidth, h = infoEl.offsetHeight;
  infoEl.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + "px";
  infoEl.style.top = Math.max(8, r.top - h - 14) + "px";
}

document.addEventListener("click", e => {
  if (!e.target.closest(".info-dot") && !e.target.closest("#towerInfo")) hideTowerInfo();
});

/* ===== Inspect modal: click a patrol with the Inspect tool ===== */
const inspectEl = (() => {
  const el = document.createElement("div");
  el.id = "inspectModal";
  el.hidden = true;
  el.innerHTML = `
    <div class="im-card">
      <div class="im-head">
        <canvas class="im-icon" width="16" height="16"></canvas>
        <div class="im-title"><h3 id="imName"></h3><p id="imInfo"></p></div>
        <button id="imClose" title="Close (Space)">&times;</button>
      </div>
      <div class="im-hp"><span>Health</span><b id="imHpText"></b></div>
      <div class="bar im-bar"><i id="imHpFill"></i></div>
      <div id="imRows"></div>
      <div id="imNote"></div>
      <div class="im-actions" id="imUpgrades">
        <button id="imUpDmg"></button>
        <button id="imUpSpd"></button>
      </div>
      <div class="im-actions" id="imLab" style="display:none">
        <button id="imResearch">Open research</button>
      </div>
      <div class="im-actions" id="imTune">
        <button id="imMode"></button>
        <button id="imRotate">Rotate</button>
      </div>
      <div class="im-actions">
        <button id="imAim">Aim</button>
        <button id="imRepair"></button>
        <button id="imSell"></button>
      </div>
    </div>`;
  document.body.appendChild(el);
  return el;
})();
let inspectTower = null;

function towerRows(t) {
  const id = t[2], def = TOWER_TYPES[id], rt = RT_TOWER[id] || {};
  const dmg = +((rt.dmg || 0) * dmgMult(t)).toFixed(1), cd = +((rt.cd || 0) / rateMult(t)).toFixed(2), n = attackers(t);
  const rows = [["Paid", "$" + (t[5] || def.cost)]];
  if ((t[11] || 0) > 0) rows.push(["Shield", Math.ceil(t[11]) + " / " + TOWER_TYPES.shell.shield]);
  if (isUpgradable(t)) rows.push(["Levels", `damage ${lvDmg(t)} · speed ${lvSpd(t)}`]);
  if (def.bridge) rows.push(["Gate", isGateOpen(t) ? "Open: everyone passes" : "Closed: poachers must cut through"], ["Change", "Button below, C, or click it with its tool"]);
  else if (def.wall) rows.push(["Effect", "Must be cut through"]);
  else if (def.trap) rows.push(...trapRows(def));
  else if (def.crew) rows.push(["Repairs", STATION.rate + " hp/s per ranger"], ["Rangers", String(STATION.crew)], ["Work area", def.range + " tiles"]);
  else if (def.light) rows.push(t[3] >= CONE ? ["Mode", "Beam, " + def.cone.range + " tile cone"] : ["Mode", "Circle, " + def.range + " tile radius"], ...(t[3] >= CONE ? [["Facing", DIR_LABELS[t[3] - CONE]]] : []), ["Change", "Buttons below, or R / C while pointing at it"]);
  else if (def.lab) rows.push(["Projects", state.research.active.length ? state.research.active.map(a => RESEARCH[a.id].name + " " + researchDaysLeft(a) + "d").join(", ") : "Idle"], ["Benches", state.research.active.length + " / " + researchSlots()], ["Progress", researchRate() + " day per day"], ["Open", "Button below, or T"]);
  else if (def.income) rows.push(["Income", "+$" + def.income + " per day"]);
  else if (def.radio) rows.push(["Boost", "+" + Math.round(RADIO.rate * 100) + "% fire rate within " + RADIO.range + " tiles"]);
  else if (def.camera) rows.push(t[3] >= CONE ? ["Mode", "Beam, " + def.cone.range + " tile cone"] : ["Mode", "Circle, " + def.range + " tile radius"], ...(t[3] >= CONE ? [["Facing", DIR_LABELS[t[3] - CONE]]] : []), ["Change", "Buttons below, or R / C while pointing at it"]);
  else if (def.nursery) rows.push(["Heals", "1 wildlife every " + NURSERY.days + " days"], ["Progress", (state.nurseryDays || 0) + " / " + NURSERY.days + " days"]);
  else if (def.mark) rows.push(["Damage", dmg + " every " + cd + " s"], ["Mark", "+" + Math.round(MARK.bonus * 100) + "% damage taken for " + MARK.time + " s"], ["Range", def.range + " tiles"]);
  else if (rt.slow) rows.push(["Damage", dmg + " every " + cd + " s" + (n > 1 ? " × " + n : "")], ["Line", def.length + " tiles, pierces"], ["Facing", DIR_LABELS[t[3] || 0]], ["Slow", Math.round((1 - TRANQ.slow) * 100) + "% for " + TRANQ.time + " s"]);
  else if (def.single) rows.push(["Strike", dmg + " damage after a " + rt.lock + " s lock-on"], ["Drones", String(n)], ["Target", "The tankiest poacher in range"], ["Range", def.range + " tiles"]);
  else if (def.aim) rows.push(["Damage", dmg + " every " + cd + " s (splash)" + (n > 1 ? " × " + n : "")], ["Launch range", def.range + " tiles"], ["Aim", aimOf(t).join(", ")]);
  else if (def.wet) rows.push(["Boats", String(n)], ["Damage", dmg + " every " + cd + " s each"], ["Guns", "Front and back: up to 2 targets"], ["Sails", "Connected river within " + def.range + " tiles; bridges stop it unless open"], ["Fight reach", BOAT.reach + " tiles from the boat"]);
  else if (rt.roam) rows.push(["Damage", (RANGER.count + n - 1) + " rangers × " + dmg + " every " + cd + " s"], ["Patrol area", def.range + " tiles"], ["Fight reach", RANGER.reach + " tiles"]);
  else if (def.hole) rows.push(["Damage", dmg + " every " + cd + " s" + (n > 1 ? " × " + n : "")], ["Target", "Closest to the exit"], ["Range", (t[3] === HIGH ? Math.round(def.range * def.high.range) + " tiles (mountain)" : def.range + " tiles")], ["Blind zone", (t[3] === HIGH ? def.hole * def.high.hole : def.hole) + " tiles"]);
  else rows.push(["Damage", dmg + " every " + cd + " s" + (n > 1 ? " × " + n : "")], ["Target", "Closest to the exit"], ["Range", def.range + " tiles"]);
  return rows;
}

const renderInspectRows = t => { $("imRows").innerHTML = towerRows(t).map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join(""); };

function openInspect(x, y) {
  const t = towerAt(x, y);
  if (!t) { closeInspect(); return; }
  const id = t[2], def = TOWER_TYPES[id];
  if (def.lab && state.phase === "run") { state.message = "The Research center is locked while a day is running."; closeInspect(); draw(); return; }
  const meta = UNIT_META[id] || { label: def.name, info: def.info };
  inspectTower = t;
  $("imName").textContent = meta.label;
  $("imInfo").textContent = meta.info;
  const g = inspectEl.querySelector(".im-icon").getContext("2d");
  g.clearRect(0, 0, 16, 16);
  g.imageSmoothingEnabled = false;
  const sprite = SPRITES.cache[def.size > 1 ? id + "_icon" : TOWER_SPRITE[id] || id];
  if (sprite) g.drawImage(sprite, 0, 0);
  renderInspectRows(t);
  inspectDragged = false;
  inspectEl.hidden = false;
  $("imAim").style.display = def.aim ? "" : "none";
  $("imTune").style.display = def.cone || def.shape === "forward" || def.bridge ? "" : "none";
  $("imUpgrades").style.display = isUpgradable(t) ? "" : "none";
  $("imLab").style.display = def.lab ? "" : "none";
  tooltipEl.style.display = "none";
  updateInspect();
  draw();
}

function closeInspect() { const had = inspectTower; inspectTower = null; inspectEl.hidden = true; if (had) draw(); }

/* puts the card next to the tower on screen (right side, or left if there is no room) */
function positionInspect() {
  if (!inspectTower || inspectDragged) return;
  const r = canvas.getBoundingClientRect(), s = r.width / GRID;
  const tl = r.left + inspectTower[0] * s, tt = r.top + inspectTower[1] * s, z = s * sizeOf(inspectTower[2]);
  const card = inspectEl.firstElementChild, w = card.offsetWidth, h = card.offsetHeight, gap = 12;
  let left = tl + z + gap;
  if (left + w > window.innerWidth - 8) left = tl - w - gap;
  left = Math.max(8, Math.min(window.innerWidth - w - 8, left));
  const top = Math.max(8, Math.min(window.innerHeight - h - 8, tt + z / 2 - h / 2));
  card.style.left = left + "px";
  card.style.top = top + "px";
}
$("viewport").addEventListener("scroll", positionInspect, { passive: true });

/* drag the card by its title area; once moved it stays where you put it until you inspect another patrol */
let inspectDragged = false;
(function () {
  const card = inspectEl.firstElementChild, head = card.querySelector(".im-head");
  let drag = null;
  head.addEventListener("pointerdown", e => {
    if (e.target.closest("#imClose")) return;
    const r = card.getBoundingClientRect();
    drag = { dx: e.clientX - r.left, dy: e.clientY - r.top };
    head.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  head.addEventListener("pointermove", e => {
    if (!drag) return;
    inspectDragged = true;
    const w = card.offsetWidth, h = card.offsetHeight;
    card.style.left = Math.max(0, Math.min(window.innerWidth - w, e.clientX - drag.dx)) + "px";
    card.style.top = Math.max(0, Math.min(window.innerHeight - h, e.clientY - drag.dy)) + "px";
  });
  const end = () => { drag = null; };
  head.addEventListener("pointerup", end);
  head.addEventListener("pointercancel", end);
})();

/* cheap refresh (text and widths only, never rebuilds the buttons), called from draw() */
function updateInspect() {
  if (!inspectTower) return;
  const t = inspectTower;
  if (!state.towers.includes(t) || towerHp(t) <= 0 || state.phase === "home") { closeInspect(); return; }
  const def = TOWER_TYPES[t[2]], hp = Math.max(0, towerHp(t)), built = isBuilt(t), running = state.phase === "run";
  const frac = hp / def.hp;
  setText($("imHpText"), Math.round(hp) + " / " + def.hp);
  const fill = $("imHpFill");
  fill.style.width = frac * 100 + "%";
  fill.style.background = frac > 0.5 ? "#2dd4bf" : frac > 0.25 ? "#e67e22" : "#ef4444";

  const repairCostNow = built ? repairCost(t) : 0;
  const refund = built ? Math.floor((t[5] || def.cost) * sellRefund()) : (t[5] || def.cost);
  const repairBtn = $("imRepair"), sellBtn = $("imSell");
  setText(repairBtn, repairCostNow > 0 ? `Repair  $${repairCostNow}` : "Repair");
  setText(sellBtn, built ? `Sell  +$${refund}` : `Cancel build  +$${refund}`);
  repairBtn.disabled = running || repairCostNow <= 0 || repairCostNow > state.gold;
  sellBtn.disabled = running;
  $("imAim").disabled = !built;
  if (def.bridge) {
    setText($("imMode"), isGateOpen(t) ? "Gate: Open (click to close)" : "Gate: Closed (click to open)");
    $("imMode").style.display = "";
    $("imRotate").style.display = "none";
    $("imMode").disabled = !built;
  } else if (def.cone || def.shape === "forward") {
    const beam = def.cone ? t[3] >= CONE : true;
    setText($("imMode"), beam ? "Mode: Beam" : "Mode: Circle");
    $("imMode").style.display = def.cone ? "" : "none";
    $("imRotate").style.display = beam ? "" : "none";
    setText($("imRotate"), beam ? "Rotate " + DIR_LABELS[def.cone ? t[3] - CONE : t[3] || 0] : "Rotate");
    $("imMode").disabled = $("imRotate").disabled = !built;
  }
  if (isUpgradable(t)) {
    for (const [btnId, track, label] of [["imUpDmg", "dmg", "Damage"], ["imUpSpd", "spd", "Speed"]]) {
      const cost = upgradeCost(t, track), lv = track === "dmg" ? lvDmg(t) : lvSpd(t), btn = $(btnId);
      setText(btn, cost === null ? `${label} MAX` : `${label} Lv${lv} → ${lv + 1}  $${cost}`);
      btn.disabled = running || !built || cost === null || cost > state.gold;
    }
  }

  let note = "";
  if (!built) note = `Under construction: ${Math.ceil(t[6])} s left`;
  else if (running) note = "Selling, repairing and upgrading are locked while a day is running.";
  else if (repairCostNow > state.gold) note = `Not enough funding to repair (need $${repairCostNow}).`;
  setText($("imNote"), note);
  positionInspect();
}

$("imClose").onclick = closeInspect;
inspectEl.addEventListener("click", e => { if (e.target === inspectEl) closeInspect(); });
$("imRepair").onclick = () => {
  if (!inspectTower || state.phase === "run") return;
  const r = repairTower(inspectTower);
  if (r.msg) state.message = r.msg;
  draw();
};
for (const [btnId, track] of [["imUpDmg", "dmg"], ["imUpSpd", "spd"]]) {
  $(btnId).onclick = () => {
    if (!inspectTower || state.phase === "run") return;
    const r = upgradeTower(inspectTower, track);
    if (r.msg) state.message = r.msg;
    renderInspectRows(inspectTower);
    draw();
  };
}
$("imSell").onclick = () => {
  if (!inspectTower || state.phase === "run") return;
  const r = sellTower(inspectTower[0], inspectTower[1]);
  if (r.msg) state.message = r.msg;
  closeInspect();
  draw();
};

$("imMode").onclick = () => {
  const t = inspectTower;
  if (!t || !isBuilt(t)) return;
  const r = TOWER_TYPES[t[2]].bridge ? toggleGate(t) : toggleLightMode(t);
  if (r.msg) state.message = r.msg;
  renderInspectRows(t);
  draw();
};
$("imRotate").onclick = () => {
  const t = inspectTower;
  if (!t || !canRotate(t)) return;
  const r = rotateTower(t);
  if (r.msg) state.message = r.msg;
  renderInspectRows(t);
  draw();
};

$("imAim").onclick = () => {
  const t = inspectTower;
  if (!t || !TOWER_TYPES[t[2]].aim || !isBuilt(t)) return;
  state.aiming = t;
  closeInspect();
  draw();
};

/* any press outside the card closes it (clicking a patrol re-opens it through the click handler) */
document.addEventListener("pointerdown", e => {
  if (inspectTower && !e.target.closest(".im-card")) closeInspect();
}, true);

function buildShop() {
  const shop = $("shop");
  shop.innerHTML = "";
  const cards = document.createElement("div");   // row of tower cards; the type tabs sit in a row above it
  cards.id = "shopCards";
  const list = document.createElement("div");    // the tower cards scroll here
  list.id = "shopList";
  cards.appendChild(list);

  // [0] Hand / Inspect tool (no tower selected)
  const handBtn = document.createElement("button");
  handBtn.className = "tower-btn";
  handBtn.dataset.type = "hand";
  handBtn.innerHTML = `<canvas class="t-icon" width="16" height="16"></canvas><span class="t-text"><b><span class="key">Space</span>Inspect</b><em>Look only</em></span>`;
  handBtn.title = "[Space] Inspect: look at tiles and pan the map without placing a tower.";
  const handIcon = handBtn.querySelector(".t-icon").getContext("2d");
  handIcon.imageSmoothingEnabled = false;
  handIcon.drawImage(SPRITES.cache.inspect, 0, 0);
  handBtn.onclick = () => { state.selected = "hand"; draw(); };
  // Inspect joins the Types row (added below) as its last, amber button

  // category tabs: only tabs that hold at least one tower are shown
  const tabs = document.createElement("div");
  tabs.id = "shopTabs";
  for (const tab of SHOP_TABS) {
    const n = Object.values(TOWER_TYPES).filter(d => (d.cat || "tower") === tab.id).length;
    if (!n) continue;
    const tb = document.createElement("button");
    tb.className = "shop-tab";
    tb.dataset.tab = tab.id;
    tb.innerHTML = `<span class="tk">&#8679;${tabs.children.length + 1}</span>${tab.name}<i>${n}</i>`;
    tb.title = `${tab.name} (Shift+${tabs.children.length + 1})`;
    tb.onclick = () => { shopTab = tab.id; applyShopTab(); };
    tabs.appendChild(tb);
  }
  // Inspect is its own tall card at the right end of the dock, outside the Types / Tower block
  const dock = $("shopDock");
  dock.querySelectorAll(":scope > .tower-btn").forEach(old => old.remove());
  dock.appendChild(handBtn);
  shop.appendChild(tabs);
  shop.appendChild(cards);

  Object.entries(TOWER_TYPES).forEach(([id, def], i) => {
    const meta = UNIT_META[id] || { label: def.name, color: def.color, info: def.info };
    const btn = document.createElement("button");
    btn.className = "tower-btn";
    btn.dataset.type = id;
    btn.dataset.cat = def.cat || "tower";
    btn.innerHTML = `<canvas class="t-icon" width="16" height="16"></canvas>` +
                    `<span class="t-text"><b><span class="key">${shopInTab(def.cat || "tower").indexOf(id) + 1}</span>${meta.label}</b><em>$${def.cost}</em></span>`;
    // hovering a card opens its full stats card (the same one the little "i" opens), not the short tip
    btn.onmouseenter = () => showTowerInfo(id, btn, true);
    btn.onmouseleave = () => { if (!infoPinned) hideTowerInfo(); };
    const sprite = SPRITES.cache[SHOP_SPRITE[id]];
    if (sprite) {
      const g = btn.querySelector(".t-icon").getContext("2d");
      g.imageSmoothingEnabled = false;
      g.drawImage(sprite, 0, 0);
    }
    btn.onclick = () => { state.selected = id; draw(); };
    list.appendChild(btn);
  });

  const dirs = document.createElement("div");
  dirs.id = "dirs";
  dirs.innerHTML = '<span id="dirsLabel">Aim:</span><button id="lightModeBtn" title="Floodlight mode (C)"></button>';
  DIR_LABELS.forEach((label, dir) => {
    const btn = document.createElement("button");
    btn.dataset.dir = dir;
    btn.textContent = label;
    btn.onclick = () => { state.dir = dir; draw(); };
    dirs.appendChild(btn);
  });
  const hint = document.createElement("span");
  hint.textContent = "(R to rotate)";
  hint.id = "dirsHint";
  dirs.appendChild(hint);
  shop.appendChild(dirs);
  if (!tabs.querySelector(`[data-tab="${shopTab}"]`) && tabs.firstChild) shopTab = tabs.firstChild.dataset.tab;
  applyShopTab();
}

/* tower ids of one shop tab, in shop order; the number keys count from 1 inside the open tab */
function shopInTab(tab) {
  return Object.keys(TOWER_TYPES).filter(id => (TOWER_TYPES[id].cat || "tower") === tab);
}
let shopTab = "tower", shopSel = null;
function applyShopTab() {
  document.querySelectorAll("#shopTabs .shop-tab").forEach(b => b.classList.toggle("on", b.dataset.tab === shopTab));
  document.querySelectorAll("#shop .tower-btn[data-cat]").forEach(b => b.classList.toggle("off", b.dataset.cat !== shopTab));
}

const setText = (el, value) => { value = String(value); if (el && el.textContent !== value) el.textContent = value; };

function towerStatus(type) {
  const def = TOWER_TYPES[type], owned = ownedCount(state.towers, type), cost = towerPrice(type);
  const price = "$" + cost + (def.max ? " · " + owned + "/" + def.max : "") + (def.cone ? " · " + (state.lightCone ? "Beam" : "Circle") : "");
  if (def.max && owned >= def.max) return { cls: "poor", text: "Max reached" };
  if (cost > state.gold) return { cls: "poor", text: "Need $" + (cost - state.gold) };
  return { cls: "", text: price };
}

function updateShop() {
  // choosing a tower (card, number key) jumps to its tab; browsing other tabs afterwards is left alone
  if (state.selected !== shopSel) {
    shopSel = state.selected;
    const d = TOWER_TYPES[shopSel];
    if (d && (d.cat || "tower") !== shopTab) { shopTab = d.cat || "tower"; applyShopTab(); }
  }
  const selCat = TOWER_TYPES[state.selected] ? (TOWER_TYPES[state.selected].cat || "tower") : null;
  document.querySelectorAll("#shopTabs .shop-tab").forEach(b => b.classList.toggle("sel", b.dataset.tab === selCat));
  document.querySelectorAll(".tower-btn").forEach(btn => {
    const type = btn.dataset.type;
    if (type === "hand") {
      btn.classList.toggle("selected", isHandMode());
      btn.classList.remove("poor");
      return;
    }
    btn.classList.toggle("selected", type === state.selected);
    const st = towerStatus(type);
    btn.classList.toggle("poor", st.cls === "poor");
    btn.classList.toggle("blocked", st.cls === "blocked");
    btn.classList.toggle("ok", st.cls === "ok");
    setText(btn.querySelector("em"), st.text);
  });
  const dirs = $("dirs");
  const selDef = TOWER_TYPES[state.selected];
  const isLight = !!(selDef && selDef.cone), isLine = !!(selDef && selDef.shape === "forward"), showDirs = isLine || (isLight && state.lightCone);
  dirs.style.display = isLine || isLight ? "flex" : "none";
  setText($("dirsLabel"), isLight ? selDef.name + ":" : "Aim:");
  const modeBtn = $("lightModeBtn");
  modeBtn.style.display = isLight ? "" : "none";
  setText(modeBtn, state.lightCone ? "Beam" : "Circle");
  modeBtn.onclick = () => { state.lightCone = !state.lightCone; draw(); };
  $("dirsHint").style.display = showDirs ? "" : "none";
  dirs.querySelectorAll("button[data-dir]").forEach(btn => {
    btn.style.display = showDirs ? "" : "none";
    btn.classList.toggle("selected", +btn.dataset.dir === state.dir);
  });

  canvas.style.cursor = state.aiming || !isHandMode() ? "crosshair" : "grab";
}

function updateWildlifeIcons(lives) {
  const box = $("wildlifeIcons");
  if (!box) return;
  if (box.children.length !== state.maxLives) {
    box.innerHTML = Array.from({ length: state.maxLives }, (_, i) => ANIMALS[i % 2]).join("");
  }
  for (let i = 0; i < state.maxLives; i++) box.children[i].classList.toggle("lost", i >= lives);
}

let lastCenteredWave = -1;

function updateCountdownUI() {
  const skip = $("skipBtn");
  if (!skip) return;
  const building = state.phase === "setup" || state.phase === "place";
  const plotting = building && !state.plan;          // the AI is still planning in the background
  const waiting = plotting && state.countdown <= 0;  // ...and the build time is already over
  setText($("cdLabel"), state.phase === "run" ? "Day " + (state.wave + 1) + " in progress"
    : state.phase === "planning" || waiting ? "The poachers are plotting..."
    : building ? "Day " + (state.wave + 1) + " starts in"
    : "...");
  setText($("cdTime"), waiting ? "..." : building ? Math.max(0, Math.ceil(state.countdown)) + "s" : "");
  $("cdTime").classList.toggle("urgent", building && !waiting && state.countdown <= 10);
  setText(skip, plotting ? "Plotting..." : building ? "Start Day " + (state.wave + 1) : "Running");
  skip.disabled = !building || plotting;
}

function updateHud(pos) {
  const lives = Math.max(0, state.lives);
  const lost = state.phase === "over";
  const placing = state.phase === "place" || state.phase === "setup" || state.phase === "run";

  $("healthFill").style.width = (lives / state.maxLives) * 100 + "%";
  setText($("healthText"), lives + "/" + state.maxLives);
  updateWildlifeIcons(lives);
  setText($("waveText"), "Day " + (state.wave + (lost ? 0 : 1)));
  setText($("difficultyText"), DIFFICULTY[state.depth].name + " (d" + state.depth + ")");
  const forecast = state.weather[state.wave];
  setText($("weatherText"), forecast ? WEATHER[forecast.type].name : "");
  $("weatherText").dataset.tip = forecast ? WEATHER[forecast.type].name + ": " + WEATHER[forecast.type].note : "";
  setText($("goldText"), state.gold);
  updateShop();
  if (typeof updateResearchUI === "function") updateResearchUI();
  $("shop").style.display = state.phase === "home" ? "none" : "";

  updateCountdownUI();


  $("banner").style.display = placing || state.aiming ? "block" : "none";
  setText($("banner"), state.aiming
    ? "Aiming the net launcher: click a tile inside the yellow range to move its target zone · Space to cancel"
    : isHandMode()
    ? "Inspect Mode: Click a patrol to upgrade, repair or sell it · Drag to pan · Press 1-9 to pick a tower, Shift+1/2 to switch type"
    : state.phase === "setup"
      ? "Drag map to pan · Pinch or Ctrl + scroll to zoom · Click to deploy patrols · Press Space to Inspect"
      : "Deploy patrols ($" + state.gold + " left). The day starts when the timer ends · Press Space to Inspect");

  $("endScreen").style.display = lost ? "flex" : "none";
  $("endTitle").textContent = "Wildlife Population Depleted";
  if ($("endStats")) $("endStats").textContent = state.endStats || "";

  if (state.phase === "setup" && state.spawns.length && lastCenteredWave !== 0) {
    lastCenteredWave = 0;
    const [rx, ry] = spawnInfo(0).region;
    setTimeout(() => centerOnTile(rx + REGION_SIZE / 2, ry + REGION_SIZE / 2), 40);
  } else if (state.phase === "home") {
    lastCenteredWave = -1;
  }
}

function drawScene(pos) {
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, BASE_PX, BASE_PX);
  const practice = $("showRoute").checked;

  drawTerrain();
  drawProtectedZones();
  drawBorder();
  drawSpawnRegions();

  if (state.phase === "place" && practice) {
    state.candidates.forEach(path => strokePath(path, "rgba(43, 108, 176, 0.55)", 1.5, [4, 3]));
  }
  if (state.plan && practice) state.plan.routes.forEach((r, i) => strokePath(r.path, SQUAD_COLORS[i], 2, [4, 2]));
  else if (state.rt && state.phase === "run") drawSeenRoutes(state.rt);   // the route is hidden: only what a camera trap has spotted shows
  if (state.lastPlan && !state.plan) state.lastPlan.routes.forEach(r => strokePath(r.path, "rgba(217, 119, 6, 0.3)", 1.5, [2, 2]));

  const rt = state.rt;
  if (inspectTower && state.towers.includes(inspectTower)) {
    const t = inspectTower, def = TOWER_TYPES[t[2]];
    ctx.fillStyle = def.crew ? "rgba(34, 197, 94, 0.28)" : "rgba(56, 189, 248, 0.28)";
    for (const [dx, dy] of reachTiles(t)) {
      const rx = t[0] + dx, ry = t[1] + dy;
      if (inBounds(rx, ry) && (def.wet || !isSolid(state.terrain[tileId(rx, ry)]))) ctx.fillRect(rx * TILE, ry * TILE, TILE, TILE);
    }
  }
  if (inspectTower && state.towers.includes(inspectTower) && TOWER_TYPES[inspectTower[2]].wet) drawDockZone(inspectTower[0], inspectTower[1], TOWER_TYPES[inspectTower[2]]);
  if (state.selected === "light") {
    ctx.fillStyle = "rgba(255, 236, 190, 0.10)";
    for (const t of state.towers) {
      if (!TOWER_TYPES[t[2]].light || !isBuilt(t) || towerHp(t) <= 0) continue;
      for (const [dx, dy] of FT[t[2]][t[3] || 0].list) {
        const lx = t[0] + dx, ly = t[1] + dy;
        if (inBounds(lx, ly) && !isSolid(state.terrain[tileId(lx, ly)])) ctx.fillRect(lx * TILE, ly * TILE, TILE, TILE);
      }
    }
  }
  if (typeof FX !== "undefined") FX.drawGround(ctx);
  state.towers.forEach(t => { if (towerHp(t) > 0) drawTower(t, rt && rt.off === t); });
  drawCrews();
  drawBoats(rt);
  drawAimZones();
  drawAimGuide();
  drawPreview();

  if (WEATHER_TINT[WX.type]) {
    ctx.fillStyle = WEATHER_TINT[WX.type];
    ctx.fillRect(0, 0, BASE_PX, BASE_PX);
  }
  drawTimeOfDay();
  if (state.rt) drawEnemies(state.rt);
  if (typeof FX !== "undefined") FX.drawAir(ctx);
}

let hudAt = 0;
function draw(pos, ambient) {
  if (state.phase === "home" || !state.weather.length) drawScene(pos);
  else withWeather(state.wave, () => drawScene(pos));
  const now = performance.now();
  if (ambient && now - hudAt < 120) return;   // animation frames refresh the HUD ~8x/s; clicks and phase changes stay instant
  hudAt = now;
  updateHud(pos);
  updateInspect();
}

(function drawCoinIcon() {
  const c = $("coinIcon");
  if (!c) return;
  const g = c.getContext("2d");
  g.imageSmoothingEnabled = false;
  g.drawImage(SPRITES.cache.coin, 0, 0);
})();

initCameraControls();

/* ===== themed hover hints: replaces the browser's native title tooltips inside the game ===== */
const uiTip = (() => {
  const el = document.createElement("div");
  el.id = "uiTip";
  el.hidden = true;
  document.body.appendChild(el);
  return el;
})();
let tipFor = null;

function hideTip() { uiTip.hidden = true; tipFor = null; }

function placeTip(el) {
  const r = el.getBoundingClientRect(), w = uiTip.offsetWidth, h = uiTip.offsetHeight;
  const left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2));
  let top = r.bottom + 10;
  if (top + h > window.innerHeight - 8) top = r.top - h - 10;
  if (el.closest("#shopDock")) {   // the shop is a strip along the bottom: tips open upwards
    uiTip.style.left = left + "px";
    uiTip.style.top = Math.max(8, r.top - h - 12) + "px";
    return;
  }
  uiTip.style.left = left + "px";
  uiTip.style.top = Math.max(8, top) + "px";
}

document.addEventListener("mouseover", e => {
  const el = e.target.closest ? e.target.closest("[title], [data-tip]") : null;
  if (!el || !el.closest("#game")) { hideTip(); return; }
  if (el.hasAttribute("title")) {
    el.dataset.tip = el.getAttribute("title");
    el.removeAttribute("title");
  }
  const text = el.dataset.tip;
  if (!text) { hideTip(); return; }
  tipFor = el;
  uiTip.textContent = text;
  uiTip.hidden = false;
  placeTip(el);
});
document.addEventListener("mouseout", e => { if (tipFor && !tipFor.contains(e.relatedTarget)) hideTip(); });
document.addEventListener("pointerdown", hideTip);
document.addEventListener("wheel", hideTip, { passive: true });

/* shop deck: toggle, and keep its top edge just under the health card */
function setShopOpen(on) {
  $("shopDock").classList.toggle("closed", !on);
  $("shopCaret").innerHTML = on ? "&#9660;" : "&#9650;";
  $("game").classList.toggle("shop-closed", !on);
  hideTowerInfo();
  if (!on) { state.selected = "hand"; draw(); }
}
$("shopToggle").onclick = () => setShopOpen($("shopDock").classList.contains("closed"));

/* the shop is a strip along the bottom: things that sit above it (hint banner, aim / mode panel) follow its height via --dock-h */
const syncDockHeight = () => document.documentElement.style.setProperty("--dock-h", $("shopDock").getBoundingClientRect().height + "px");
new ResizeObserver(syncDockHeight).observe($("shopDock"));
window.addEventListener("resize", syncDockHeight);