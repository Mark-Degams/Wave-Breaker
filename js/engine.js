"use strict";

function newMatch(depth) {
  const d = DIFFICULTY[depth];
  unitCache.clear();
  state.depth = depth;
  state.ai = { ...AI_PRESETS[depth] };
  generateTerrain();
  Object.assign(state, {
    towers: [], wave: 0, lives: d.lives, maxLives: d.lives, gold: d.gold,
    selected: "post", dir: 0, hover: null, aiming: null, plan: null, lastPlan: null, candidates: [], bought: [], boughtAt: [], counter: {}, adapt: { clean: 0, boost: 0 },
    heat: new Array(CELLS).fill(0), heatVersion: 0, model: freshModel(), rt: null, countdown: SETUP_SECONDS, phase: "setup"
  });
}

/* t[6] = seconds of construction left (missing = built). Planner towers made by makeTower() count as built. */
const isBuilt = t => !(t[6] > 0);
const buildFrac = t => isBuilt(t) ? 1 : 1 - t[6] / BUILD_TIME[t[2]];
function advanceBuilds(dt) {
  for (const t of state.towers) {
    if (!(t[6] > 0)) continue;
    t[6] = Math.max(0, t[6] - dt);
    if (t[6] === 0) if (typeof FX !== "undefined") FX.built(t);
  }
}

/* support towers heal every other built patrol in their range; returns true if anything changed */
function advanceHeals(dt) {
  let changed = false;
  for (const m of state.towers) {
    const rate = TOWER_TYPES[m[2]].heal;
    if (!rate || !isBuilt(m) || towerHp(m) <= 0) continue;
    for (const t of state.towers) {
      if (t === m || !isBuilt(t) || towerHp(t) <= 0) continue;
      const max = TOWER_TYPES[t[2]].hp, hp = towerHp(t);
      if (hp >= max || !inTowerRange(t[0], t[1], m)) continue;
      t[4] = Math.min(max, hp + rate * dt);
      changed = true;
    }
  }
  return changed;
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
  const def = TOWER_TYPES[type], id = tileId(x, y);
  if (!inBounds(x, y)) return { ok: false, msg: "" };
  if (inNoBuildZone(x, y)) return { ok: false, msg: "You cannot build next to the spawn region." };
  if (state.protect[id] && !isSolid(state.terrain[id])) return { ok: false, msg: "Too close to a waterhole or supply cache: leave the 3x3 around it clear." };
  if (!canBuild(x, y, state.wave, !!def.wall) || state.towers.some(t => t[0] === x && t[1] === y)) return { ok: false, msg: "" };
  if (def.max && ownedCount(state.towers, type) >= def.max) return { ok: false, msg: `You can only have ${def.max} ${def.name}s.` };
  const price = towerPrice(type);
  if (state.gold < price) return { ok: false, msg: `${def.name} costs $${price}, you have $${state.gold}.` };
  state.gold -= price;
  const tower = makeTower(x, y, type, def.shape === "forward" || def.aim ? dir : 0, price);
  tower[6] = BUILD_TIME[type];
  state.towers.push(tower);
  if (state.phase === "place" || state.phase === "run") { state.bought.push(type); state.boughtAt.push([x, y]); }
  if (typeof FX !== "undefined") FX.placed(x, y);
  return { ok: true, msg: `${def.name} started: ${BUILD_TIME[type]} s to build. Funding left: $${state.gold}.` };
}

function sellTower(x, y) {
  const i = state.towers.findIndex(t => t[0] === x && t[1] === y);
  if (i < 0) return { ok: false, msg: "" };
  const t = state.towers[i], refund = isBuilt(t) ? Math.floor(t[5] * SELL_REFUND) : t[5];
  state.towers.splice(i, 1);
  state.gold += refund;
  return { ok: true, msg: `${TOWER_TYPES[t[2]].name} sold for $${refund}.` };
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
  const earned = d.income + state.wave * INCOME_PER_DAY; // kill bounty is paid per kill in realtime.js
  state.gold += earned;

  const lostTowers = [];
  state.towers = state.towers.filter((t, i) => {
    t[4] = Math.max(0, sim.hp[i]);
    if (t[4] > 0) return true;
    lostTowers.push(t);
    return false;
  });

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
  const adapt = adaptAfterWave(leaked, lost);
  return { leaked, lost, stopped, thirsty, starved, earned, lostTowers, total: units.length, adapt };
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