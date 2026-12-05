"use strict";

const isWallTower = t => !!TOWER_TYPES[t[2]].wall;
const ownedCount = (towers, type) => towers.filter(t => t[2] === type).length;
const towerHp = t => t[4] === undefined ? TOWER_TYPES[t[2]].hp : t[4];

function squadCount(wave) {
  const n = wave >= 5 ? 3 : wave >= state.ai.splitFrom ? 2 : 1;
  return Math.min(n, DIFFICULTY[state.depth].maxSquads);
}

function composition(wave, d) {
  const t = new Array(ENEMIES_PER_WAVE).fill("hunter");
  if (wave >= 1) { t[1] = "runner"; t[4] = "runner"; }
  if (wave >= 4) t[7] = "runner";
  if (wave >= 3) t[6] = "porter";
  if (wave >= 7) t[3] = "porter";
  if (d.sabotage && wave >= 2) t[5] = "saboteur";
  if (d.sabotage && wave >= 6) t[8] = "saboteur";
  if (BOSS_WAVES.includes(wave)) t[9] = "boss";
  return t;
}

const unitCache = new Map();
function waveUnits(wave) {
  const squads = squadCount(wave), key = state.depth * 1000 + wave * 10 + squads;
  if (unitCache.has(key)) return unitCache.get(key);
  const d = DIFFICULTY[state.depth];
  const units = composition(wave, d).map((trait, i) => {
    const tr = TRAITS[trait];
    const base = trait === "boss" ? BOSS_HEALTH : 3 * (i + 1) * tr.health;
    return { i, trait, tr, health: Math.round(base * (1 + d.growth * wave)), sq: i % squads,
             start: Math.ceil(ENEMY_GAP * Math.floor(i / squads)), armor: tr.armor * d.armor };
  });
  unitCache.set(key, units);
  return units;
}

function waveSummary(wave) {
  const count = {};
  for (const u of waveUnits(wave)) count[u.tr.name] = (count[u.tr.name] || 0) + 1;
  return Object.entries(count).map(([name, n]) => n + " " + name + (n > 1 ? "s" : "")).join(", ");
}

/* damage per tile of the area towers that are up; mud doubles it, forest halves it, armor reduces it */
function damageTable(path, towers, up, armor) {
  const area = towers.filter((t, i) => up[i] && !TOWER_TYPES[t[2]].single && !TOWER_TYPES[t[2]].wall);
  return path.map(tile => {
    const x = tileX(tile), y = tileY(tile), type = state.terrain[tile];
    const factor = (type === MUD ? MUD_DAMAGE : type === FOREST ? FOREST_DAMAGE : 1) * (1 - armor);
    let sum = 0;
    for (const tower of area) if (inTowerRange(x, y, tower)) sum += factor * TOWER_TYPES[tower[2]].dmg * (TOWER_TYPES[tower[2]].planFactor || 1);
    return sum;
  });
}

const killPriority = type => ({ sniper: state.ai.pSniper, cannon: state.ai.pCannon, post: state.ai.pPost }[type] || 1);

/* The whole wave, tick by tick. Every enemy keeps its own meters and moves by its own speed:
   - entering a tile costs tileDrain x that tile's drain, a tick spent blocked costs idleDrain x it; water/food refill; a meter at 0 ends the enemy
   - area towers hit an enemy for each tile it enters, and again for each tick it stands still
   - snipers fire every SNIPER_PERIOD ticks at the tankiest enemy in range
   - walls stop whoever reaches them; each stopped enemy hits the wall for WALL_HIT of its remaining health per tick
   - saboteurs stop within SAB_REACH of their target tower and wear it down
   returns { dead[i] (path index), cause[i] ("tower" | "thirst" | "hunger"), exit[i] (tick), hp (tower hit points after),
             units, trace/th/hu (only when asked) } */
function simulateWave(plan, towers, wave, wantTrace = false) {
  const units = waveUnits(wave), N = units.length;
  const paths = plan.routes.map(r => r.path);
  const upath = units.map(u => paths[Math.min(u.sq, paths.length - 1)]);
  const usq = units.map(u => Math.min(u.sq, paths.length - 1));
  const hpT = towers.map(towerHp);

  let off = -1;
  if (WEATHER[WX.type].disable) {
    let best = 0;
    towers.forEach((t, i) => { const def = TOWER_TYPES[t[2]]; if (!def.wall && def.dmg > best) { best = def.dmg; off = i; } });
  }
  const up = () => towers.map((t, i) => i !== off && hpT[i] > 0);

  const onPaths = new Set();
  for (const p of paths) for (let k = 1; k < p.length; k++) onPaths.add(p[k]);
  const wallAt = new Map();
  towers.forEach((t, i) => { const tile = tileId(t[0], t[1]); if (isWallTower(t) && onPaths.has(tile)) wallAt.set(tile, i); });
  const solid = tile => { const i = wallAt.get(tile); return i !== undefined && hpT[i] > 0; };

  const snipers = [];
  towers.forEach((t, i) => { if (TOWER_TYPES[t[2]].single && i !== off) snipers.push(i); });

  const target = new Array(N).fill(-1), stop = new Array(N).fill(-1);
  units.forEach((u, i) => {
    if (!u.tr.sabotage) return;
    let bestPrio = -1;
    towers.forEach((t, ti) => {
      if (isWallTower(t) || hpT[ti] <= 0) return;
      const prio = killPriority(t[2]), path = upath[i];
      for (let k = 0; k < path.length; k++) {
        if (distSq(tileX(path[k]), tileY(path[k]), t[0], t[1]) > SAB_REACH * SAB_REACH) continue;
        if (prio > bestPrio || (prio === bestPrio && k < stop[i])) { bestPrio = prio; target[i] = ti; stop[i] = k; }
        break;
      }
    });
  });
  const sabotage = target.some(t => t >= 0);

  let tables = new Map();
  const tableOf = i => {
    const key = usq[i] * 1000 + Math.round(units[i].armor * 100);
    let t = tables.get(key);
    if (!t) { t = damageTable(upath[i], towers, up(), units[i].armor); tables.set(key, t); }
    return t;
  };

  const dead = new Array(N).fill(-1), exit = new Array(N).fill(-1), cause = new Array(N).fill("");
  const pos = new Array(N).fill(-1), acc = new Array(N).fill(0), taken = new Array(N).fill(0);
  const thirst = new Array(N).fill(THIRST_MAX), hunger = new Array(N).fill(HUNGER_MAX);
  const wallHit = new Array(N).fill(-1);
  const done = i => dead[i] >= 0 || exit[i] >= 0;

  const hurt = (i, amount) => {
    taken[i] += amount;
    if (units[i].health - taken[i] <= 0) { dead[i] = pos[i]; cause[i] = "tower"; return true; }
    return false;
  };
  const drain = (i, type, rate) => {
    thirst[i] -= drainT(type) * rate * WX.thirst;
    hunger[i] -= drainH(type) * rate * WX.hunger;
    if (type === WATER) thirst[i] = THIRST_MAX;
    if (type === FOOD) hunger[i] = HUNGER_MAX;
    if (thirst[i] <= 0 || hunger[i] <= 0) {
      dead[i] = pos[i]; cause[i] = thirst[i] <= 0 ? "thirst" : "hunger";
      return true;
    }
    return false;
  };
  const sabotaging = i => target[i] >= 0 && hpT[target[i]] > 0 && pos[i] >= stop[i];

  const unitTick = (i, t) => {
    const u = units[i];
    if (t < u.start) return;
    const path = upath[i], last = path.length - 1, tr = u.tr, tab = tableOf(i);
    if (pos[i] < 0) { pos[i] = 0; hurt(i, tab[0]); return; }

    let entered = false, blocked = false;
    if (sabotaging(i)) {
      hpT[target[i]] -= SAB_DMG;
      if (hpT[target[i]] <= 0) tables = new Map();
      blocked = true;
    } else {
      acc[i] += tr.speed * WX.speed;
      let steps = Math.floor(acc[i] / SPEED_UNIT);
      acc[i] -= steps * SPEED_UNIT;
      for (; steps > 0; steps--) {
        if (sabotaging(i) || solid(path[pos[i] + 1])) { blocked = true; break; }
        pos[i]++; entered = true;
        if (drain(i, state.terrain[path[pos[i]]], tr.tileDrain)) return;
        if (hurt(i, tab[pos[i]])) return;
        if (pos[i] === last) { exit[i] = t; return; }
      }
    }
    if (!entered) {
      if (blocked && drain(i, state.terrain[path[pos[i]]], tr.idleDrain)) return;
      hurt(i, tab[pos[i]]);
    }
  };

  const interacts = wantTrace || snipers.length > 0 || wallAt.size > 0 || sabotage;

  if (!interacts) {
    for (let i = 0; i < N; i++) for (let t = units[i].start; !done(i) && t < 3000; t++) unitTick(i, t);
    return { dead, cause, exit, units, hp: hpT, off, trace: null, th: null, hu: null };
  }

  const trace = wantTrace ? units.map(() => []) : null;
  const thTrace = wantTrace ? units.map(() => []) : null, huTrace = wantTrace ? units.map(() => []) : null;
  for (let t = 0; t < 3000; t++) {
    let running = false;
    for (let i = 0; i < N; i++) {
      if (done(i)) continue;
      running = true;
      wallHit[i] = -1;
      unitTick(i, t);
      if (!done(i) && pos[i] >= 0 && pos[i] < upath[i].length - 1 && solid(upath[i][pos[i] + 1])) wallHit[i] = upath[i][pos[i] + 1];
    }
    if (t % SNIPER_PERIOD === 0) {
      for (const si of snipers) {
        if (hpT[si] <= 0) continue;
        let pick = -1, most = 0;
        for (let i = 0; i < N; i++) {
          if (done(i) || pos[i] < 0) continue;
          if (!inTowerRange(tileX(upath[i][pos[i]]), tileY(upath[i][pos[i]]), towers[si])) continue;
          if (units[i].health > most) { most = units[i].health; pick = i; }
        }
        if (pick >= 0) hurt(pick, TOWER_TYPES[towers[si][2]].dmg * (1 - units[pick].armor));
      }
    }
    for (let i = 0; i < N; i++) {
      if (wallHit[i] < 0 || done(i)) continue;
      const wi = wallAt.get(wallHit[i]);
      hpT[wi] -= Math.max(1, WALL_HIT * (units[i].health - taken[i]));
    }
    if (trace) for (let i = 0; i < N; i++) {
      trace[i].push(pos[i]);
      thTrace[i].push(Math.max(0, thirst[i])); huTrace[i].push(Math.max(0, hunger[i]));
    }
    if (!running) break;
  }
  return { dead, cause, exit, units, hp: hpT, off, trace, th: thTrace, hu: huTrace };
}

/* expected lives lost: the leak cost of every enemy that gets out */
function leakValue(sim) {
  let sum = 0;
  for (let i = 0; i < sim.dead.length; i++) if (sim.dead[i] < 0) sum += sim.units[i].tr.leak;
  return sum;
}
const survivors = (plan, towers, wave) => leakValue(simulateWave(plan, towers, wave));