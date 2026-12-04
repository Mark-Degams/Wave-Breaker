"use strict";

/* REAL-TIME BATTLE (drives actual play).
   Poachers walk along their locked route in continuous time, towers fire on cooldowns, and shots are real
   projectiles that take time to arrive. battle.js stays as the AI's cheap tick-based planner model, so the AI's
   predictions are now estimates. Everything here is dt-based and uses no Math.random, so it can run headless.

   Units: positions are path indexes (floats), tile coordinates are floats with the tile centre at +0.5.
   One old "tick" = RT.TICK seconds, so per-tick rules (idle drain, sabotage damage, fence damage) keep their scale. */
const RT = { DT: 1 / 30, TPS: 1.25, TICK: 0.8, MAX_TIME: 600 };   /* TICK = 1 / TPS: the time a baseline poacher needs for one tile */

/* cd: seconds between shots. speed: projectile tiles/second. pick: "front" = closest to the exit, "tank" = most health left.
   splash: radius in tiles that a landing shot hurts. Tuning knobs, expect to change them after playtesting. */
const RT_TOWER = {
  post:   { cd: 0.8, dmg: 8,  speed: 16, pick: "front" },
  watch:  { cd: 1.2, dmg: 4,  speed: 16, pick: "front" },
  cannon: { cd: 2.2, dmg: 40, speed: 11, pick: "front", splash: 1.3 },
  sniper: { cd: 2.0, dmg: 45, speed: 28, pick: "tank" }
};

function startRealtime(plan, wave) {
  const units = waveUnits(wave), towers = state.towers;
  const rt = {
    t: 0, wave, plan, done: false, shots: [], fx: [], units: [], cool: new Map(),
    off: null, walls: new Map(), wallCount: -1
  };

  if (WEATHER[WX.type].disable) {
    let best = 0;
    for (const t of towers) {
      const def = TOWER_TYPES[t[2]];
      if (!def.wall && isBuilt(t) && def.dmg > best) { best = def.dmg; rt.off = t; }
    }
  }

  units.forEach((u, i) => {
    const path = plan.routes[Math.min(u.sq, plan.routes.length - 1)].path;
    const r = {
      i, u, path, pos: -1, state: "wait", startT: u.start * RT.TICK,
      th: THIRST_MAX, hu: HUNGER_MAX, hp: u.health,
      target: null, stop: -1, wall: null, blocked: false, flash: 0,
      x: 0, y: 0, cause: "", deadIdx: -1
    };
    if (u.tr.sabotage) {
      let bestPrio = -1;
      for (const t of towers) {
        if (isWallTower(t) || towerHp(t) <= 0 || !isBuilt(t)) continue;
        const prio = killPriority(t[2]);
        for (let k = 0; k < path.length; k++) {
          if (distSq(tileX(path[k]), tileY(path[k]), t[0], t[1]) > SAB_REACH * SAB_REACH) continue;
          if (prio > bestPrio || (prio === bestPrio && k < r.stop)) { bestPrio = prio; r.target = t; r.stop = k; }
          break;
        }
      }
    }
    rt.units.push(r);
  });
  return rt;
}

const rtTile = r => r.path[Math.max(0, Math.min(r.path.length - 1, Math.round(r.pos)))];
const rtActive = r => r.state === "walk";

function rtPlace(r) {
  const last = r.path.length - 1, i = Math.min(last, Math.floor(r.pos + 1e-9)), f = r.pos - i;
  const a = r.path[i], b = r.path[Math.min(last, i + 1)];
  r.x = tileX(a) + (tileX(b) - tileX(a)) * f + 0.5;
  r.y = tileY(a) + (tileY(b) - tileY(a)) * f + 0.5;
}

function rtKill(r, cause) {
  r.state = "dead";
  r.cause = cause;
  r.deadIdx = Math.max(0, Math.min(r.path.length - 1, Math.round(r.pos)));
}

/* returns true if this drain ended the poacher */
function rtDrain(r, type, rate) {
  r.th -= drainT(type) * rate * WX.thirst;
  r.hu -= drainH(type) * rate * WX.hunger;
  if (type === WATER) r.th = THIRST_MAX;
  if (type === FOOD) r.hu = HUNGER_MAX;
  if (r.th <= 0 || r.hu <= 0) { rtKill(r, r.th <= 0 ? "thirst" : "hunger"); return true; }
  return false;
}

function rtEnter(r, k) {
  if (rtDrain(r, state.terrain[r.path[k]], r.u.tr.tileDrain)) return true;
  if (k === r.path.length - 1) {
    r.state = "exit";
    state.lives -= r.u.tr.leak;
    return true;
  }
  return false;
}

function rtHurt(rt, r, dmg) {
  const type = state.terrain[rtTile(r)];
  const d = dmg * (type === MUD ? MUD_DAMAGE : type === FOREST ? FOREST_DAMAGE : 1) * (1 - r.u.armor);
  r.hp -= d;
  r.flash = 0.14;
  rt.fx.push({ k: "txt", x: r.x, y: r.y - 0.6, text: String(Math.max(1, Math.round(d))), age: 0 });
  if (r.hp <= 0) rtKill(r, "tower");
}

function rtRefreshWalls(rt) {
  if (rt.wallCount === state.towers.length) return;
  rt.wallCount = state.towers.length;
  rt.walls = new Map();
  for (const t of state.towers) if (isWallTower(t)) rt.walls.set(tileId(t[0], t[1]), t);
}
const rtWallAt = (rt, tile) => {
  const t = rt.walls.get(tile);
  return t && towerHp(t) > 0 && isBuilt(t) ? t : null;
};
const rtSabotaging = r => r.target && towerHp(r.target) > 0 && r.pos >= r.stop;

function rtMove(rt, r, dt) {
  r.flash = Math.max(0, r.flash - dt);
  if (r.state === "wait") {
    if (rt.t < r.startT) return;
    r.state = "walk"; r.pos = 0; rtPlace(r);
  }
  if (r.state !== "walk") return;

  const path = r.path, tr = r.u.tr;
  r.blocked = false; r.wall = null;

  if (rtSabotaging(r)) {
    r.target[4] = towerHp(r.target) - SAB_DMG * dt / RT.TICK;
    r.blocked = true;
  } else {
    let move = tr.speed / SPEED_UNIT * RT.TPS * WX.speed * dt;
    while (move > 1e-9 && r.state === "walk") {
      const next = Math.floor(r.pos + 1e-9) + 1;
      const wall = rtWallAt(rt, path[next]);
      const limit = wall ? next - 0.4 : next;       // a fence stops a poacher just before its tile
      const room = limit - r.pos;
      if (room <= 1e-9) { r.blocked = true; r.wall = wall; break; }
      const step = Math.min(move, room);
      r.pos += step; move -= step;
      if (!wall && r.pos >= next - 1e-9) {
        r.pos = next;
        if (rtEnter(r, next)) break;
        if (rtSabotaging(r)) { r.blocked = true; break; }
      }
    }
  }

  if (r.state === "walk" && r.blocked) {
    if (r.wall) r.wall[4] = towerHp(r.wall) - Math.max(1, WALL_HIT * r.hp) * dt / RT.TICK;
    rtDrain(r, state.terrain[rtTile(r)], tr.idleDrain * dt / RT.TICK);
  }
  if (r.state === "walk" || r.state === "exit") rtPlace(r);
}

function rtPick(rt, t, cfg) {
  let best = null, score = 0;
  for (const r of rt.units) {
    if (!rtActive(r)) continue;
    const tile = rtTile(r);
    if (!inTowerRange(tileX(tile), tileY(tile), t)) continue;
    const s = cfg.pick === "tank" ? r.hp : r.pos;      // "front" = furthest along its route
    if (!best || s > score) { best = r; score = s; }
  }
  return best;
}

function rtTowers(rt, dt) {
  for (const t of state.towers) {
    const cfg = RT_TOWER[t[2]];
    if (!cfg || towerHp(t) <= 0 || !isBuilt(t) || t === rt.off) continue;
    let cd = (rt.cool.has(t) ? rt.cool.get(t) : 0) - dt;
    if (cd <= 0) {
      const target = rtPick(rt, t, cfg);
      if (target) {
        const sx = t[0] + 0.5, sy = t[1] + 0.5;
        rt.shots.push({ x: sx, y: sy, ox: sx, oy: sy, tgt: target, tx: target.x, ty: target.y, dmg: cfg.dmg, speed: cfg.speed, type: t[2], splash: cfg.splash || 0 });
        cd = cfg.cd;
      } else cd = 0;
    }
    rt.cool.set(t, cd);
  }
}

function rtShots(rt, dt) {
  const live = [];
  for (const s of rt.shots) {
    if (rtActive(s.tgt)) { s.tx = s.tgt.x; s.ty = s.tgt.y; }
    else if (!s.splash) continue;                       // the target is gone, a single shot fizzles
    const dx = s.tx - s.x, dy = s.ty - s.y, dist = Math.hypot(dx, dy), step = s.speed * dt;
    s.ox = s.x; s.oy = s.y;
    if (dist > step) { s.x += dx / dist * step; s.y += dy / dist * step; live.push(s); continue; }
    if (s.splash) {
      rt.fx.push({ k: "ring", x: s.tx, y: s.ty, r: s.splash, age: 0 });
      for (const r of rt.units) if (rtActive(r) && Math.hypot(r.x - s.tx, r.y - s.ty) <= s.splash) rtHurt(rt, r, s.dmg);
    } else {
      rt.fx.push({ k: "ring", x: s.tx, y: s.ty, r: 0.4, age: 0 });
      rtHurt(rt, s.tgt, s.dmg);
    }
  }
  rt.shots = live;
}

function stepRealtime(rt, dt) {
  rt.t += dt;
  rtRefreshWalls(rt);
  for (const r of rt.units) rtMove(rt, r, dt);
  rtTowers(rt, dt);
  rtShots(rt, dt);
  for (const f of rt.fx) f.age += dt;
  rt.fx = rt.fx.filter(f => f.age < (f.k === "txt" ? 0.8 : 0.3));
  if (rt.units.every(r => r.state === "dead" || r.state === "exit") || rt.t > RT.MAX_TIME) rt.done = true;
}

/* the same shape finishWave() already reads */
function realtimeResult(rt) {
  const us = rt.units;
  return {
    units: us.map(r => r.u),
    exit: us.map(r => r.state === "exit" ? 1 : -1),
    cause: us.map(r => r.cause),
    dead: us.map(r => r.state === "dead" ? r.deadIdx : -1),
    hp: state.towers.map(towerHp)
  };
}