"use strict";

function newMatch(depth) {
  const d = DIFFICULTY[depth];
  unitCache.clear();
  CREWS.clear();
  clearWalkCache();
  state.depth = depth;
  setDifficultyGrid(depth);
  refreshPathGrid();
  state.ai = { ...AI_PRESETS[depth] };
  generateTerrain();
  Object.assign(state, {
    towers: [], wave: 0, lives: d.lives, maxLives: d.lives, gold: d.gold,
    selected: "post", dir: 0, hover: null, aiming: null, plan: null, lastPlan: null, candidates: [], bought: [], boughtAt: [], counter: {}, adapt: { clean: 0, boost: 0 },
    heat: new Array(CELLS).fill(0), heatVersion: 0, model: freshModel(), research: freshResearch(), nurseryDays: 0, rt: null, countdown: SETUP_SECONDS, phase: "setup"
  });
}

/* t[6] = seconds of construction left (missing = built). Planner towers made by makeTower() count as built. */
const isBuilt = t => !(t[6] > 0);
const buildFrac = t => isBuilt(t) ? 1 : Math.max(0, Math.min(1, 1 - t[6] / buildTimeOf(t[2])));
function advanceBuilds(dt) {
  for (const t of state.towers) {
    if (!(t[6] > 0)) continue;
    t[6] = Math.max(0, t[6] - dt);
    if (t[6] === 0) {
      if (TOWER_TYPES[t[2]].bridge) resetWet();   // a finished gate now opens or blocks the river
      if (typeof FX !== "undefined") FX.built(t);
    }
  }
}

/* Ranger station crews. Each station sends its rangers on foot to the most damaged patrol in its work area; they stand next to it
   and repair it. They are slow, and they can't cross water, rivers (except bridges) or mountains, so a patrol they can't get next
   to is never repaired. Runs during the build phase and the day. Returns true while any crew member is on the move or working. */
const CREWS = new Map();
function crewStep(m, dt) {
  const def = TOWER_TYPES[m[2]], cx = m[0] + 0.5, cy = m[1] + 0.5;
  let list = CREWS.get(m);
  if (!list) { list = []; CREWS.set(m, list); }
  for (let k = list.length; k < STATION.crew; k++) list.push({ x: cx, y: cy, tgt: null, face: 1, moving: false, fight: false, anim: 0, cool: 0 });
  const zone = walkZone(m[0], m[1], def.range);
  const hurt = state.towers.filter(t => t !== m && isBuilt(t) && towerHp(t) > 0 && towerHp(t) < TOWER_TYPES[t[2]].hp &&
                                       distSq(t[0], t[1], m[0], m[1]) <= def.range * def.range && zone.reaches(t[0] + 0.5, t[1] + 0.5, STATION.reach))
                         .sort((a, b) => towerHp(a) / TOWER_TYPES[a[2]].hp - towerHp(b) / TOWER_TYPES[b[2]].hp);
  let busy = false;
  for (const g of list) {
    g.moving = false; g.fight = false;
    if (g.tgt && !hurt.includes(g.tgt)) g.tgt = null;
    if (!g.tgt) g.tgt = hurt.find(t => !list.some(o => o !== g && o.tgt === t)) || hurt[0] || null;   // prefer a patrol nobody is on yet
    if (g.tgt) {
      busy = true;
      const t = g.tgt, tx = t[0] + 0.5, ty = t[1] + 0.5;
      if (Math.hypot(tx - g.x, ty - g.y) > STATION.reach) walkStep(zone, g, tx, ty, STATION.speed * (1 + researchBonus("crews")) * dt);
      else {
        g.fight = true; g.face = tx >= g.x ? 1 : -1;
        t[4] = Math.min(TOWER_TYPES[t[2]].hp, towerHp(t) + STATION.rate * (1 + researchBonus("repair")) * dt);
      }
    } else if (Math.hypot(cx - g.x, cy - g.y) > 0.3) {
      busy = true;
      walkStep(zone, g, cx, cy, STATION.speed * (1 + researchBonus("crews")) * dt);
    }
  }
  return busy;
}
function advanceRepairs(dt) {
  for (const m of [...CREWS.keys()]) if (!state.towers.includes(m)) CREWS.delete(m);
  const stations = state.towers.filter(m => TOWER_TYPES[m[2]].crew && isBuilt(m) && towerHp(m) > 0);
  if (!stations.length) return false;
  let busy = false;
  for (let left = dt; left > 1e-9; ) {
    const s = Math.min(left, 0.1);
    left -= s;
    for (const m of stations) if (crewStep(m, s)) busy = true;
  }
  return busy;
}

function repairTower(t) {
  const cost = repairCost(t);
  if (cost <= 0) return { ok: false, msg: "Already at full health." };
  if (state.gold < cost) return { ok: false, msg: `Repair costs $${cost}, you have $${state.gold}.` };
  state.gold -= cost;
  t[4] = TOWER_TYPES[t[2]].hp;
  return { ok: true, msg: `${TOWER_TYPES[t[2]].name} repaired for $${cost}.` };
}

function buildTower(x, y, type, dir = 0) {
  const def = TOWER_TYPES[type];
  for (const [px, py] of footTiles(type, x, y)) {
    const id = tileId(px, py);
    if (!inBounds(px, py)) return { ok: false, msg: "" };
    if (inNoBuildZone(px, py)) return { ok: false, msg: "You cannot build next to the spawn region." };
    if (def.wet && !nextToRiver(px, py)) return { ok: false, msg: "The patrol dock has to be built on the riverbank, right next to the river." };
    if (def.bridge && state.terrain[id] !== BRIDGE) return { ok: false, msg: "A drawbridge has to be built on a bridge." };
    if (def.snow && state.terrain[id] !== SNOW && snowSpotExists(state.wave)) return { ok: false, msg: "The Research center needs cooling: build it on snow." };
    if (state.terrain[id] === MOUNTAIN && !def.high) return { ok: false, msg: "Only a lookout can be built on a mountain." };
    if (state.protect[id] && (!isSolid(state.terrain[id]) || def.high)) return { ok: false, msg: "Too close to a water source or cache: keep the 3x3 around a waterhole, and the 4 tiles touching a cache or small source, clear." };
    if (!canBuild(px, py, state.wave, onRoad(def), type) || towerAt(px, py)) return { ok: false, msg: def.size > 1 ? `The ${def.name} needs a clear ${def.size}x${def.size} area.` : "" };
  }
  if (def.max && ownedCount(state.towers, type) >= def.max) return { ok: false, msg: `You can only have ${def.max} ${def.name}${def.max === 1 ? "" : "s"}.` };
  const price = towerPrice(type);
  if (state.gold < price) return { ok: false, msg: `${def.name} costs $${price}, you have $${state.gold}.` };
  state.gold -= price;
  const tower = makeTower(x, y, type, footFor(type, x, y, dir), price);
  tower[6] = buildTimeOf(type);
  state.towers.push(tower);
  if (def.bridge) resetWet();
  if (state.phase === "place" || state.phase === "run") { state.bought.push(type); state.boughtAt.push([x, y]); }
  if (typeof FX !== "undefined") FX.placed(x, y);
  return { ok: true, msg: `${def.name} started: ${buildTimeOf(type)} s to build. Funding left: $${state.gold}.` };
}

function sellTower(x, y) {
  const i = state.towers.findIndex(t => covers(t, x, y));
  if (i < 0) return { ok: false, msg: "" };
  const t = state.towers[i], refund = isBuilt(t) ? Math.floor(t[5] * sellRefund()) : t[5];
  state.towers.splice(i, 1);
  if (TOWER_TYPES[t[2]].bridge) resetWet();
  state.gold += refund;
  return { ok: true, msg: `${TOWER_TYPES[t[2]].name} sold for $${refund}.` };
}

/* Sandbag shield (the "pumpkin"): not a tower of its own, it wraps a patrol. t[11] is the shield's hit points; they soak damage before the patrol's own health. */
const shieldable = t => !!t && !isWallTower(t) && !isTrapTower(t) && !TOWER_TYPES[t[2]].shell && towerHp(t) > 0 && (t[11] || 0) < TOWER_TYPES.shell.shield;
function armorTower(x, y) {
  const t = towerAt(x, y), def = TOWER_TYPES.shell;
  if (!t) return { ok: false, msg: "Click one of your patrols to fit a sandbag shield." };
  if (isWallTower(t) || isTrapTower(t)) return { ok: false, msg: "Fences and traps can't be shielded." };
  const have = t[11] || 0, name = TOWER_TYPES[t[2]].name;
  if (have >= def.shield) return { ok: false, msg: `The ${name} already has a full shield.` };
  const cost = Math.max(1, Math.ceil(towerPrice("shell") * (def.shield - have) / def.shield));
  if (state.gold < cost) return { ok: false, msg: `A shield costs $${cost}, you have $${state.gold}.` };
  state.gold -= cost;
  t[5] = (t[5] || TOWER_TYPES[t[2]].cost) + cost;
  t[11] = def.shield;
  if (typeof FX !== "undefined") FX.placed(t[0], t[1]);
  return { ok: true, msg: `Sandbag shield fitted to the ${name} for $${cost}.` };
}

function upgradeTower(t, track) {
  if (!isUpgradable(t) || !isBuilt(t)) return { ok: false, msg: "" };
  const cost = upgradeCost(t, track);
  if (cost === null) return { ok: false, msg: "Already at max level." };
  if (state.gold < cost) return { ok: false, msg: `Upgrade costs $${cost}, you have $${state.gold}.` };
  const before = attackers(t);
  state.gold -= cost;
  t[5] = (t[5] || TOWER_TYPES[t[2]].cost) + cost;
  if (track === "dmg") t[9] = lvDmg(t) + 1; else t[10] = lvSpd(t) + 1;
  const level = track === "dmg" ? lvDmg(t) : lvSpd(t);
  return { ok: true, msg: `${TOWER_TYPES[t[2]].name} ${track === "dmg" ? "damage" : "speed"} upgraded to level ${level} for $${cost}.` + (attackers(t) > before ? " Extra attacker unlocked!" : "") };
}

/* Built towers that point somewhere can be turned at any time, free. Net launchers aim instead (setAim). */
const DIR_NAMES = ["north", "east", "south", "west"];
const canRotate = t => { const d = TOWER_TYPES[t[2]]; return isBuilt(t) && (d.shape === "forward" || (!!d.cone && t[3] >= CONE)); };
function rotateTower(t) {
  if (!canRotate(t)) return { ok: false, msg: "" };
  const d = TOWER_TYPES[t[2]];
  t[3] = d.cone ? CONE + (t[3] - CONE + 1) % 4 : ((t[3] || 0) + 1) % 4;
  return { ok: true, msg: `${d.name} now facing ${DIR_NAMES[d.cone ? t[3] - CONE : t[3]]}.` };
}
function toggleLightMode(t) {
  if (!TOWER_TYPES[t[2]].cone || !isBuilt(t)) return { ok: false, msg: "" };
  t[3] = t[3] >= CONE ? 0 : CONE + state.dir;
  return { ok: true, msg: t[3] >= CONE ? `${TOWER_TYPES[t[2]].name} set to beam, facing ${DIR_NAMES[t[3] - CONE]}.` : `${TOWER_TYPES[t[2]].name} set to circle.` };
}
/* a built drawbridge opens or closes, free and at any time, even while a day runs */
function toggleGate(t) {
  if (!TOWER_TYPES[t[2]].bridge) return { ok: false, msg: "" };
  if (!isBuilt(t)) return { ok: false, msg: "Still under construction." };
  t[12] = t[12] === 1 ? 0 : 1;
  resetWet();
  return { ok: true, msg: t[12] === 1 ? "Drawbridge open: boats, rangers and poachers pass." : "Drawbridge closed: poachers must cut through it." };
}
/* a built floodlight cycles: circle -> beam up -> right -> down -> left -> circle (free, any time) */
function cycleLightMode(t) {
  if (!isBuilt(t)) return { ok: false, msg: "Still under construction." };
  t[3] = t[3] >= CONE + 3 ? 0 : t[3] >= CONE ? t[3] + 1 : CONE;
  return { ok: true, msg: t[3] >= CONE ? `${TOWER_TYPES[t[2]].name} beam facing ${DIR_NAMES[t[3] - CONE]}.` : `${TOWER_TYPES[t[2]].name} set to circle.` };
}

function setAim(t, ax, ay) {
  if (!inBounds(ax, ay) || !aimInRange(t, ax, ay)) return { ok: false, msg: `Out of range: it reaches ${TOWER_TYPES[t[2]].range} tiles.` };
  t[7] = ax; t[8] = ay;
  return { ok: true, msg: "Net launcher aimed." };
}

function repairCost(t) {
  const def = TOWER_TYPES[t[2]];
  return Math.ceil(def.cost * REPAIR_RATE * (def.hp - towerHp(t)) / def.hp);
}
const totalRepairCost = () => state.towers.reduce((sum, t) => sum + repairCost(t), 0);

/* Prepare a route before the build controls open. Search can improve it in the background. */
function prepareDayPlan() {
  extendTimeline(state.wave + SPAWN_LOOKAHEAD);
  state.bought = [];
  state.boughtAt = [];
  state.counter[state.wave] = counterPicks(state.towers, state.wave);
  const boost = state.adapt ? state.adapt.boost : 0;
  const depth = Math.min(3, state.depth + boost);
  state.ai.beam = boost && state.depth >= 3 ? 2 : 0;

  const started = performance.now();
  clearRouteCache();
  withWeather(state.wave, () => {
    const spawn = spawnTile(state.wave);
    const base = routes(state.towers, spawn, DEEP_ROUTES, [0]);
    state.candidates = base.map(route => route.path);
    state.plan = base.length ? derivePlan(state.towers, spawn, base[0], base, squadCount(state.wave), false) : null;
  });
  return { plan: state.plan, nodes: 0, ms: performance.now() - started, reached: 0, depth };
}

/* synchronous version, used by headless tests. The game itself plans in the background through Planner.lock() (planner.js). */
function planWave(alphaBeta = true) {
  state.bought = [];
  state.boughtAt = [];
  extendTimeline(state.wave + SPAWN_LOOKAHEAD);
  const result = runPlan(state.towers, state.depth, alphaBeta, state.wave, state.gold, PLAN_BUDGET_MS, false);
  state.plan = result.plan;
  state.candidates = result.candidates;
  return result;
}

/* applies a finished wave. The UI already took lives one by one while animating, so it passes applyLives = false. */
function finishWave(sim, applyLives = true) {
  const d = DIFFICULTY[state.depth], units = sim.units;
  let leaked = 0, lost = 0, stopped = 0, thirsty = 0, starved = 0;
  units.forEach((u, i) => {
    if (sim.exit[i] >= 0) { leaked++; lost += u.tr.leak; }
    if (sim.cause[i] === "tower") stopped++;
    if (sim.cause[i] === "thirst") thirsty++;
    if (sim.cause[i] === "hunger") starved++;
  });
  if (applyLives) state.lives -= lost;
  // visitor centers that are still standing pay out too; kill bounty is paid per kill in realtime.js
  const centers = Math.round(state.towers.reduce((sum, t, i) => sum + (isBuilt(t) && sim.hp[i] > 0 ? TOWER_TYPES[t[2]].income || 0 : 0), 0) * (1 + researchBonus("tourism")));
  const nurseries = state.towers.reduce((n, t, i) => n + (TOWER_TYPES[t[2]].nursery && isBuilt(t) && sim.hp[i] > 0 ? 1 : 0), 0);
  const labUp = state.towers.some((t, i) => TOWER_TYPES[t[2]].lab && isBuilt(t) && sim.hp[i] > 0);
  const earned = Math.round((d.income + state.wave * INCOME_PER_DAY + centers) * incomeMult());
  state.gold += earned;

  const lostTowers = [];
  state.towers = state.towers.filter((t, i) => {
    t[4] = Math.max(0, sim.hp[i]);
    if (t[4] > 0) return true;
    lostTowers.push(t);
    return false;
  });
  if (lostTowers.some(t => TOWER_TYPES[t[2]].bridge)) resetWet();
  // wildlife nursery: every day it is still standing counts toward one restored wildlife
  state.nurseryDays = (state.nurseryDays || 0) + nurseries;
  let nursery = 0;
  while (state.nurseryDays >= NURSERY.days) { state.nurseryDays -= NURSERY.days; nursery++; }
  if (nursery) state.lives = Math.min(state.maxLives, state.lives + nursery);

  for (let k = 0; k < CELLS; k++) state.heat[k] *= 0.6;
  units.forEach((u, i) => {
    if (sim.cause[i] !== "tower") return;
    const path = state.plan.routes[Math.min(u.sq, state.plan.routes.length - 1)].path;
    state.heat[path[sim.dead[i]]] += 1;
  });
  state.heatVersion++;

  observePlayer(state.bought, state.boughtAt);
  state.bought = [];
  state.boughtAt = [];
  state.lastPlan = state.plan;
  state.plan = null;
  state.wave++;
  const research = advanceResearch(labUp);
  const adapt = adaptAfterWave(leaked, lost);
  return { leaked, lost, stopped, thirsty, starved, earned, lostTowers, total: units.length, adapt, research, nursery };
}

const hasLab = () => state.towers.some(t => TOWER_TYPES[t[2]].lab && isBuilt(t) && towerHp(t) > 0);

function startResearch(id) {
  const R = state.research, def = RESEARCH[id];
  if (!def) return { ok: false, msg: "" };
  if (state.phase === "run") return { ok: false, msg: "The lab is locked while a day is running." };
  if (!hasLab()) return { ok: false, msg: "You need a finished Research center." };
  if (R.active.some(a => a.id === id)) return { ok: false, msg: `${def.name} is already being researched.` };
  if (R.active.length >= researchSlots()) return { ok: false, msg: "Every bench is busy." };
  const lv = researchLv(id);
  if (lv >= def.max) return { ok: false, msg: `${def.name} is fully researched.` };
  if (!researchUnlocked(id)) return { ok: false, msg: "Research its prerequisites first." };
  R.active.push({ id, left: def.days[lv], total: def.days[lv] });
  return { ok: true, msg: `Research started: ${def.name} ${lv + 1}.` };
}

function cancelResearch(id) {
  const R = state.research, i = R.active.findIndex(a => a.id === id);
  if (i < 0 || state.phase === "run") return { ok: false, msg: "" };
  R.active.splice(i, 1);
  return { ok: true, msg: `Research on ${RESEARCH[id].name} cancelled; its progress is lost.` };
}

function upgradeLab(key) {
  const def = LAB_UPGRADE[key], lv = labLv(key);
  if (!def) return { ok: false, msg: "" };
  if (state.phase === "run") return { ok: false, msg: "The lab is locked while a day is running." };
  if (!hasLab()) return { ok: false, msg: "You need a finished Research center." };
  if (lv >= def.max) return { ok: false, msg: `${def.name} is at max level.` };
  const cost = def.cost[lv];
  if (state.gold < cost) return { ok: false, msg: `${def.name} costs $${cost}, you have $${state.gold}.` };
  state.gold -= cost;
  state.research.lab[key] = lv + 1;
  return { ok: true, msg: `${def.name} upgraded to level ${lv + 1} for $${cost}.` };
}

function advanceResearch(labUp) {
  const R = state.research, done = [];
  if (!R.active.length) return { done, paused: false };
  if (!labUp) return { done, paused: true };
  const rate = researchRate();
  R.active = R.active.filter(a => {
    a.left -= rate;
    if (a.left > 1e-9) return true;
    const level = R.levels[a.id] = researchLv(a.id) + 1;
    if (a.id === "habitat") {
      state.maxLives += RESEARCH.habitat.step;
      state.lives = Math.min(state.maxLives, state.lives + RESEARCH.habitat.step);
    }
    done.push({ id: a.id, level });
    return false;
  });
  return { done, paused: false };
}

/* The AI adapts to how you did: two clean days in a row make it search one day deeper (or wider on Hard, which already
   searches at the maximum depth); losing a fifth of your wildlife in a day makes it ease off again. Returns +1 / -1 / 0 when that changes. */
function adaptAfterWave(leaked, lost) {
  const a = state.adapt, before = a.boost;
  a.clean = leaked === 0 ? a.clean + 1 : 0;
  if (a.clean >= 2) a.boost = 1;
  if (lost >= Math.max(2, Math.ceil(state.maxLives * 0.2))) { a.boost = 0; a.clean = 0; }
  return a.boost - before;
}