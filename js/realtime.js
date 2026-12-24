"use strict";

/* REAL-TIME BATTLE (drives actual play).
   Poachers walk along their locked route in continuous time, towers fire on cooldowns, and shots are real
   projectiles that take time to arrive. battle.js stays as the AI's cheap tick-based planner model, so the AI's
   predictions are now estimates. Everything here is dt-based and uses no Math.random, so it can run headless.

   Units: positions are path indexes (floats), tile coordinates are floats with the tile centre at +0.5.
   One old "tick" = RT.TICK seconds, so per-tick rules (idle drain, sabotage damage, fence damage) keep their scale. */
const RT = { DT: 1 / 30, TPS: 1.25, TICK: 0.8, MAX_TIME: 600 };

/* cd: seconds between shots. speed: projectile tiles/second. pick: "front" = closest to the exit, "tank" = most health left.
   splash: radius in tiles that a landing shot hurts. Tuning knobs, expect to change them after playtesting. */
const RT_TOWER = {
  post:   { cd: 1.0, dmg: 6,  speed: 14, roam: true },
  watch:  { cd: 0.5, dmg: 4,  speed: 26, pick: "front", ranged: true },
  cannon: { cd: 2.4, dmg: 36, speed: 5,  pick: "front", splash: 1.3, fixed: true, zone: true, ranged: true },
  sniper: { cd: 0.8, dmg: 100, speed: 9, pick: "tank", drone: true, lock: 2 },
  tranq:  { cd: 1.4, dmg: 4,  speed: 22, pick: "front", ranged: true, slow: true, pierce: true },
  dock:   { cd: 0.7, dmg: 9,  speed: 16, roam: true, boat: true },   // per gun: the boat has two, front and back
  marker: { cd: 1.2, dmg: 2,  speed: 20, pick: "front", ranged: true, mark: true }
};

/* ---- walking for human crews (patrol rangers, ranger station) ----
   They can't enter mountains or open water, and rivers only on bridges. A "zone" is everything a crew based at a tower can
   walk to within `radius` tiles; fields[goal] holds the number of steps from every zone tile to a goal tile. */
const humanOk = id => { const ty = state.terrain[id]; return ty !== MOUNTAIN && ty !== RIVER && ty !== WATER && !(ty === BRIDGE && gateClosedAt(id)); };   // a closed drawbridge stops your rangers too
let walkCache = new Map();
function clearWalkCache() { walkCache = new Map(); }

function walkZone(hx, hy, radius, water = false) {
  const key = hx + "," + hy + "," + radius + "," + WX.key + "," + wetEpoch + (water ? ",w" : "");
  let z = walkCache.get(key);
  if (z) return z;
  // water = true: the zone of a patrol dock's boat, the connected river tiles (waterZone in map.js) instead of land
  const wz = water ? waterZone(hx, hy, radius) : null;
  const home = water ? (wz.length ? wz[0] : tileId(hx, hy)) : tileId(hx, hy), tiles = new Set(water ? wz : [home]), list = water ? wz.slice() : [home], near = new Map(), fields = new Map();
  for (let i = 0; !water && i < list.length; i++) {
    const x = tileX(list[i]), y = tileY(list[i]);
    for (const [dx, dy] of MOVES) {
      const nx = x + dx, ny = y + dy;
      if (!inBounds(nx, ny) || (nx - hx) ** 2 + (ny - hy) ** 2 > radius * radius + 1e-9) continue;
      const id = tileId(nx, ny);
      if (tiles.has(id) || !humanOk(id)) continue;
      tiles.add(id); list.push(id);
    }
  }
  z = {
    hx: water ? tileX(home) : hx, hy: water ? tileY(home) : hy, home, tiles, list,
    /* the zone tile closest to a point, and how far its centre is from it */
    nearest(x, y) {
      const k = Math.floor(y) * GRID + Math.floor(x);
      let n = near.get(k);
      if (!n) {
        n = { id: home, d: Infinity };
        for (const id of list) {
          const d = Math.hypot(tileX(id) + 0.5 - x, tileY(id) + 0.5 - y);
          if (d < n.d) n = { id, d };
        }
        near.set(k, n);
      }
      return n;
    },
    /* can a crew member stand within `reach` of this point? */
    reaches(x, y, reach) { return this.nearest(x, y).d <= reach - 0.1; },
    field(goal) {
      let f = fields.get(goal);
      if (f) return f;
      f = new Int16Array(CELLS).fill(32767);
      f[goal] = 0;
      const q = [goal];
      for (let i = 0; i < q.length; i++) {
        const x = tileX(q[i]), y = tileY(q[i]);
        for (const [dx, dy] of MOVES) {
          const nx = x + dx, ny = y + dy;
          if (!inBounds(nx, ny)) continue;
          const id = tileId(nx, ny);
          if (!tiles.has(id) || f[id] !== 32767) continue;
          f[id] = f[q[i]] + 1; q.push(id);
        }
      }
      fields.set(goal, f);
      return f;
    }
  };
  walkCache.set(key, z);
  return z;
}

/* moves a crew member (fields x, y, face, moving, anim) one step toward a point, going around whatever it can't walk on */
function walkStep(zone, g, tx, ty, step) {
  let goal = inBounds(Math.floor(tx), Math.floor(ty)) ? tileId(Math.floor(tx), Math.floor(ty)) : -1, px = tx, py = ty;
  if (goal < 0 || !zone.tiles.has(goal)) { goal = zone.nearest(tx, ty).id; px = tileX(goal) + 0.5; py = tileY(goal) + 0.5; }
  const gx = Math.floor(g.x), gy = Math.floor(g.y), cur = inBounds(gx, gy) ? tileId(gx, gy) : -1;
  let nx = px, ny = py;
  if (cur !== goal) {
    const f = zone.field(goal);
    let best = cur >= 0 && zone.tiles.has(cur) ? f[cur] : 32767, pick = -1;
    for (const [dx, dy] of MOVES) {
      const x = gx + dx, y = gy + dy;
      if (!inBounds(x, y)) continue;
      const id = tileId(x, y);
      if (zone.tiles.has(id) && f[id] < best) { best = f[id]; pick = id; }
    }
    if (pick >= 0) { nx = tileX(pick) + 0.5; ny = tileY(pick) + 0.5; }
    else if (!zone.tiles.has(cur)) { nx = zone.hx + 0.5; ny = zone.hy + 0.5; }   // lost: head home
  }
  rtStepTo(g, nx, ny, step, 0, 0, 1e9);
}
/* two rangers per post. reach: fight distance in tiles. slow: how much an engaged poacher is slowed. */
const RANGER = { count: 2, roamSpeed: 1.2, speed: 2.6, reach: 2, slow: 0.35, wait: 0.6 };

function startRealtime(plan, wave) {
  const units = waveUnits(wave), towers = state.towers;
  const rt = {
    t: 0, wave, plan, done: false, shots: [], fx: [], units: [], cool: new Map(),
    off: null, walls: new Map(), traps: new Map(), wallCount: -1, rangers: new Map(), boats: new Map(), drones: new Map(), rng: 12345,
    bounty: 0, kills: new Map(), credit: new Map(), charges: new Map(), reveal: plan.routes.map(r => new Uint8Array(r.path.length)), spotted: new Set()
  };
  state.minor.forEach((n, id) => { if (n) rt.charges.set(id, n); });

  if (WEATHER[WX.type].disable) {
    let best = 0;
    for (const t of towers) {
      const def = TOWER_TYPES[t[2]];
      if (!def.wall && !def.trap && isBuilt(t) && def.dmg * powerMult(t) > best) { best = def.dmg * powerMult(t); rt.off = t; }
    }
  }

  units.forEach((u, i) => {
    const path = plan.routes[Math.min(u.sq, plan.routes.length - 1)].path;
    const r = {
      i, u, path, pos: -1, state: "wait", startT: (u.start + ((plan.delays && plan.delays[Math.min(u.sq, plan.routes.length - 1)]) || 0)) * RT.TICK,
      th: THIRST_MAX, hu: HUNGER_MAX, hp: u.health,
      target: null, stop: -1, wall: null, blocked: false, flash: 0,
      x: 0, y: 0, cause: "", deadIdx: -1, engaged: 0, tranq: 0, net: 0, mark: 0
    };
    if (u.tr.sabotage) {
      let bestPrio = -1;
      for (const t of towers) {
        if (isWallTower(t) || isTrapTower(t) || towerHp(t) <= 0 || !isBuilt(t)) continue;
        const prio = killPriority(t[2]);
        for (let k = 0; k < path.length; k++) {
          if (towerDistSq(t, tileX(path[k]), tileY(path[k])) > SAB_REACH * SAB_REACH) continue;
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
  if (typeof FX !== "undefined") FX.died(r, cause);
}

/* gold for every poacher a patrol stops, paid the moment it falls; also tallies kills per patrol for the day summary */
function rtBounty(rt, r) {
  const gain = DIFFICULTY[state.depth].kill;
  state.gold += gain;
  rt.bounty += gain;
  if (r.killer) rt.kills.set(r.killer, (rt.kills.get(r.killer) || 0) + 1);
}

/* returns true if this drain ended the poacher */
/* a small spring or berry patch feeds only so many poachers a day: only a poacher walking onto the tile takes a charge */
function rtRefill(rt, tile, entering) {
  if (!state.minor[tile]) return true;
  const left = rt.charges.get(tile) || 0;
  if (!entering || left <= 0) return false;
  rt.charges.set(tile, left - 1);
  return true;
}
function rtDrain(rt, r, type, rate, tile, entering) {
  r.th -= drainT(type) * rate * WX.thirst;
  r.hu -= drainH(type) * rate * WX.hunger;
  if (type === WATER && rtRefill(rt, tile, entering)) r.th = THIRST_MAX;
  if (type === FOOD && rtRefill(rt, tile, entering)) r.hu = HUNGER_MAX;
  if (r.th <= 0 || r.hu <= 0) { rtKill(r, r.th <= 0 ? "thirst" : "hunger"); return true; }
  return false;
}

function rtEnter(rt, r, k) {
  if (rtDrain(rt, r, state.terrain[r.path[k]], r.u.tr.tileDrain, r.path[k], true)) return true;
  if (k === r.path.length - 1) {
    r.state = "exit";
    state.lives -= r.u.tr.leak;
    if (typeof FX !== "undefined") FX.escaped(r);
    return true;
  }
  rtTrap(rt, r, k);
  return r.state !== "walk";
}

/* a poacher has just stepped onto path tile k: a trap there goes off */
function rtTrap(rt, r, k) {
  const t = rt.traps.get(r.path[k]);
  if (!t || !isBuilt(t) || towerHp(t) <= 0) return;
  const def = TOWER_TYPES[t[2]];
  rtPlace(r);
  if (def.net) {
    t[4] = 0;   // single use
    const caught = rt.units.filter(o => rtActive(o) && Math.hypot(o.x - r.x, o.y - r.y) <= NET_TRAP.radius)
      .sort((a, b) => Math.hypot(a.x - r.x, a.y - r.y) - Math.hypot(b.x - r.x, b.y - r.y)).slice(0, NET_TRAP.max);
    for (const o of caught) o.net = NET_TRAP.time;
    rt.fx.push({ k: "ring", x: r.x, y: r.y, r: NET_TRAP.radius, age: 0 }, { k: "txt", x: r.x, y: r.y - 0.6, text: "netted", age: 0 });
  } else if (def.wear) {
    const before = r.hp;
    rtHurt(rt, r, def.dmg * dmgMult(t), t);
    const dealt = Math.max(0, before - Math.max(0, r.hp));   // overkill does not wear the spikes
    t[4] = Math.max(0, towerHp(t) - dealt * def.wear);
  }
}

function rtHurt(rt, r, dmg, src) {
  const type = state.terrain[rtTile(r)];
  const d = dmg * (type === MUD ? MUD_DAMAGE : 1) * (1 - r.u.armor) * (r.mark > 0 ? 1 + MARK.bonus : 1);
  r.hp -= d;
  if (src) rt.credit.set(src, (rt.credit.get(src) || 0) + d);
  r.flash = 0.14;
  rt.fx.push({ k: "txt", x: r.x, y: r.y - 0.6, text: String(Math.max(1, Math.round(d))), age: 0 });
  if (r.hp <= 0) { r.killer = src; rtKill(r, "tower"); rtBounty(rt, r); }
}

function rtRefreshWalls(rt) {
  if (rt.wallCount === state.towers.length) return;
  rt.wallCount = state.towers.length;
  rt.walls = new Map(); rt.traps = new Map();
  for (const t of state.towers) {
    if (isWallTower(t)) rt.walls.set(tileId(t[0], t[1]), t);
    else if (isTrapTower(t)) rt.traps.set(tileId(t[0], t[1]), t);
  }
}
const rtWallAt = (rt, tile) => {
  const t = rt.walls.get(tile);
  return t && towerHp(t) > 0 && isBuilt(t) && !isGateOpen(t) ? t : null;
};
const rtSabotaging = r => r.target && towerHp(r.target) > 0 && r.pos >= r.stop;

function rtMove(rt, r, dt) {
  r.flash = Math.max(0, r.flash - dt);
  r.engaged = Math.max(0, r.engaged - dt);
  r.tranq = Math.max(0, r.tranq - dt);
  r.net = Math.max(0, r.net - dt);
  r.mark = Math.max(0, (r.mark || 0) - dt);
  if (r.state === "wait") {
    if (rt.t < r.startT) return;
    r.state = "walk"; r.pos = 0; rtPlace(r);
  }
  if (r.state !== "walk") return;

  const path = r.path, tr = r.u.tr;
  r.blocked = false; r.wall = null;

  if (rtSabotaging(r)) {
    damageTower(r.target, SAB_DMG * dt / RT.TICK);
    r.blocked = true;
  } else {
    let move = tr.speed / SPEED_UNIT * RT.TPS * WX.speed * (r.engaged > 0 ? 1 - RANGER.slow : 1) * (r.tranq > 0 ? TRANQ.slow : 1) * (r.net > 0 ? NET_TRAP.slow : 1) * dt;
    while (move > 1e-9 && r.state === "walk") {
      const next = Math.floor(r.pos + 1e-9) + 1;
      const wall = tr.ignoreWalls ? null : rtWallAt(rt, path[next]);
      const limit = wall ? next - 0.4 : next;
      const room = limit - r.pos;
      if (room <= 1e-9) { r.blocked = true; r.wall = wall; break; }
      const step = Math.min(move, room);
      r.pos += step; move -= step;
      if (!wall && r.pos >= next - 1e-9) {
        r.pos = next;
        if (rtEnter(rt, r, next)) break;
        if (rtSabotaging(r)) { r.blocked = true; break; }
      }
    }
  }

  if (r.state === "walk" && r.blocked) {
    if (r.wall) {
      r.wall[4] = towerHp(r.wall) - Math.max(1, WALL_HIT * r.hp) * dt / RT.TICK;
      if (r.wall[4] <= 0 && TOWER_TYPES[r.wall[2]].bridge) resetWet();   // a broken gate leaves the bridge shut to boats
    }
    rtDrain(rt, r, state.terrain[rtTile(r)], tr.idleDrain * dt / RT.TICK, rtTile(r), false);
  }
  if (r.state === "walk" || r.state === "exit") rtPlace(r);
}

function rtPick(rt, t, cfg, skip) {
  let best = null, score = 0;
  for (const r of rt.units) {
    if (!rtActive(r) || (skip && skip(r))) continue;
    const tile = rtTile(r);
    if (!inTowerRange(tileX(tile), tileY(tile), t)) continue;
    const s = cfg.pick === "tank" ? r.hp : r.pos;
    if (!best || s > score) { best = r; score = s; }
  }
  return best;
}

function rtTowers(rt, dt) {
  for (const t of state.towers) {
    const cfg = RT_TOWER[t[2]];
    if (!cfg || cfg.roam || cfg.drone || towerHp(t) <= 0 || !isBuilt(t) || t === rt.off) continue;
    let cd = (rt.cool.has(t) ? rt.cool.get(t) : 0) - dt;
    if (cd <= 0) {
      const picked = [];
      for (let k = 0; k < attackers(t); k++) {
        // a marker gun goes for poachers that are not marked yet
        const target = cfg.zone ? rtPickZone(rt, t)
          : (cfg.mark && rtPick(rt, t, cfg, r => picked.includes(r) || r.mark > 0)) || rtPick(rt, t, cfg, r => picked.includes(r)) || picked[0];
        if (!target) break;
        picked.push(target);
        const sx = t[0] + 0.5, sy = t[1] + 0.5;
        if (cfg.pierce) {   // a dart that flies the whole line in front of the turret and hits everyone on it
          const [dx, dy] = DIRS[t[3] || 0], len = Math.floor(TOWER_TYPES[t[2]].length + 1e-9) + 0.5;   // full length: in fog only the unlit part of it is out of reach (checked per poacher below)
          rt.shots.push({ x: sx, y: sy, ox: sx, oy: sy, tgt: target, tx: sx + dx * len, ty: sy + dy * len, dmg: cfg.dmg * dmgMult(t), speed: cfg.speed, type: t[2], splash: 0, fixed: true, ranged: true, slow: true, src: t, line: { dx, dy, left: len }, hit: new Set() });
          if (typeof FX !== "undefined") FX.shot(t[2]);
          continue;
        }
        rt.shots.push({ x: sx, y: sy, ox: sx, oy: sy, tgt: target, tx: target.x, ty: target.y, dmg: cfg.dmg * dmgMult(t), speed: cfg.speed, type: t[2], splash: cfg.splash || 0, fixed: !!cfg.fixed, ranged: !!cfg.ranged, slow: !!cfg.slow, mark: !!cfg.mark, src: t });
        if (typeof FX !== "undefined") FX.shot(t[2]);
      }
      cd = picked.length ? cfg.cd / rateMult(t) : 0;
    }
    rt.cool.set(t, cd);
  }
}

function rtRand(rt) { rt.rng = (Math.imul(rt.rng, 1664525) + 1013904223) >>> 0; return rt.rng / 4294967296; }

function rtRangersOf(rt, t) {
  let list = rt.rangers.get(t);
  if (!list) { list = []; rt.rangers.set(t, list); }
  for (let k = list.length; k < RANGER.count + attackers(t) - 1; k++) list.push({ x: t[0] + 0.5, y: t[1] + 0.5, tgt: null, cool: 0.3 * k, wp: null, idle: 0.2 * k, face: 1, moving: false, fight: false, anim: 0 });
  return list;
}

function rtStepTo(g, tx, ty, step, cx, cy, leash) {
  const dx = tx - g.x, dy = ty - g.y, d = Math.hypot(dx, dy);
  if (d > 1e-6) {
    const k = Math.min(1, step / d);
    g.x += dx * k; g.y += dy * k;
    g.moving = true; g.anim += Math.min(step, d);
    if (Math.abs(dx) > 0.02) g.face = dx > 0 ? 1 : -1;
  }
  const ox = g.x - cx, oy = g.y - cy, od = Math.hypot(ox, oy);
  if (od > leash) { g.x = cx + ox / od * leash; g.y = cy + oy / od * leash; }
}

function rtRangers(rt, dt) {
  const cfg = RT_TOWER.post;
  for (const t of state.towers) {
    if (t[2] !== "post" || towerHp(t) <= 0 || !isBuilt(t) || t === rt.off) continue;
    const cx = t[0] + 0.5, cy = t[1] + 0.5;
    const leash = TOWER_TYPES.post.range * (FT === FOG_FOOT ? WEATHER.fog.range : 1);
    const zone = walkZone(t[0], t[1], leash), list = rtRangersOf(rt, t);
    // a poacher is only worth chasing if it is in the patrol area and a ranger can actually get within fighting reach of it
    const catchable = r => rtActive(r) && Math.hypot(r.x - cx, r.y - cy) <= leash + 0.5 && zone.reaches(r.x, r.y, RANGER.reach);
    for (const g of list) {
      g.cool -= dt;
      g.moving = false; g.fight = false;
      if (g.tgt && !catchable(g.tgt)) g.tgt = null;
      if (!g.tgt) {
        let best = null, bd = 1e9;
        for (const r of rt.units) {
          if (!catchable(r)) continue;
          const d = Math.hypot(r.x - g.x, r.y - g.y) + (list.some(o => o !== g && o.tgt === r) ? 1.5 : 0);
          if (d < bd) { bd = d; best = r; }
        }
        g.tgt = best;
        if (best) g.wp = null;
      }
      if (g.tgt) {
        const r = g.tgt;
        if (Math.hypot(r.x - g.x, r.y - g.y) > RANGER.reach) {
          walkStep(zone, g, r.x, r.y, RANGER.speed * dt);
        } else {
          r.engaged = 0.2;
          g.fight = true; g.face = r.x >= g.x ? 1 : -1;
          if (g.cool <= 0) {
            rt.shots.push({ x: g.x, y: g.y, ox: g.x, oy: g.y, tgt: r, tx: r.x, ty: r.y, dmg: cfg.dmg * dmgMult(t), speed: cfg.speed, type: "post", splash: 0, src: t });
            if (typeof FX !== "undefined") FX.shot("post");
            g.cool = cfg.cd / rateMult(t);
          }
        }
      } else if (g.wp) {
        walkStep(zone, g, g.wp[0], g.wp[1], RANGER.roamSpeed * dt);
        if (Math.hypot(g.wp[0] - g.x, g.wp[1] - g.y) < 0.05) { g.wp = null; g.idle = RANGER.wait * (0.5 + rtRand(rt)); }
      } else if ((g.idle -= dt) <= 0) {
        const a = rtRand(rt) * Math.PI * 2, rad = Math.sqrt(rtRand(rt)) * (leash - 0.4);
        const wx = cx + Math.cos(a) * rad, wy = cy + Math.sin(a) * rad;
        const wt = inBounds(Math.floor(wx), Math.floor(wy)) ? tileId(Math.floor(wx), Math.floor(wy)) : -1;
        if (zone.tiles.has(wt)) g.wp = [wx, wy];
        else { const n = zone.nearest(wx, wy); g.wp = [tileX(n.id) + 0.5, tileY(n.id) + 0.5]; }   // a spot it can really stand on
      }
    }
  }
}

/* Patrol dock: its boat sails the river tiles connected to the dock (a bridge stops it unless its drawbridge is open), goes after any poacher that
   comes within BOAT.reach of that water, and shoots from where it floats. It has two guns, front and back, and fights up to two poachers at once.
   If a bridge closes or breaks behind it, the boat is left outside its dock's water: it stays where it is (still shooting what comes close) until
   the gate opens again or the day ends. Extra attackers (upgrades) add boats. */
function rtBoats(rt, dt) {
  const cfg = RT_TOWER.dock;
  for (const t of state.towers) {
    const def = TOWER_TYPES[t[2]];
    if (!def.wet || towerHp(t) <= 0 || !isBuilt(t) || t === rt.off) continue;
    const zone = walkZone(t[0], t[1], def.range * (FT === FOG_FOOT ? WEATHER.fog.range : 1), true);
    if (!zone.list.length) continue;
    let list = rt.boats.get(t);
    if (!list) { list = []; rt.boats.set(t, list); }
    for (let k = list.length; k < attackers(t); k++) list.push({ x: tileX(zone.home) + 0.5, y: tileY(zone.home) + 0.5, tgt: null, tgt2: null, cool: 0.3 * k, cool2: 0.3 * k + 0.35, wp: null, idle: 0.2 * k, face: 1, moving: false, fight: false, stuck: false, anim: 0 });
    for (const g of list) {
      g.cool -= dt; g.cool2 -= dt;
      g.moving = false; g.fight = false;
      const gx = Math.floor(g.x), gy = Math.floor(g.y);
      g.stuck = !zone.tiles.has(inBounds(gx, gy) ? tileId(gx, gy) : -1);
      const inReach = r => rtActive(r) && Math.hypot(r.x - g.x, r.y - g.y) <= BOAT.reach - 0.1;
      const catchable = r => rtActive(r) && (g.stuck ? inReach(r) : zone.reaches(r.x, r.y, BOAT.reach));
      if (g.tgt && !catchable(g.tgt)) g.tgt = null;
      if (!g.tgt) {
        let best = null, bd = 1e9;
        for (const r of rt.units) {
          if (!catchable(r)) continue;
          const d = Math.hypot(r.x - g.x, r.y - g.y) + (list.some(o => o !== g && o.tgt === r) ? 1.5 : 0);
          if (d < bd) { bd = d; best = r; }
        }
        g.tgt = best;
        if (best) g.wp = null;
      }
      // second target: another poacher already inside fighting reach of the hull
      if (g.tgt2 && (g.tgt2 === g.tgt || !inReach(g.tgt2))) g.tgt2 = null;
      if (!g.tgt2) {
        let best = null, bd = 1e9;
        for (const r of rt.units) {
          if (r === g.tgt || !inReach(r)) continue;
          const d = Math.hypot(r.x - g.x, r.y - g.y);
          if (d < bd) { bd = d; best = r; }
        }
        g.tgt2 = best;
      }
      const near = g.tgt && inReach(g.tgt) ? g.tgt : null;
      if (g.tgt && !near) { if (!g.stuck) walkStep(zone, g, g.tgt.x, g.tgt.y, BOAT.speed * dt); }
      else if (!g.tgt && !g.stuck) {
        if (g.wp) {
          walkStep(zone, g, g.wp[0], g.wp[1], BOAT.roamSpeed * dt);
          if (Math.hypot(g.wp[0] - g.x, g.wp[1] - g.y) < 0.05) { g.wp = null; g.idle = BOAT.wait * (0.5 + rtRand(rt)); }
        } else if ((g.idle -= dt) <= 0) {
          const id = zone.list[Math.floor(rtRand(rt) * zone.list.length)];
          g.wp = [tileX(id) + 0.5, tileY(id) + 0.5];
        }
      }
      const frontT = near || g.tgt2, backT = g.tgt2 || near;   // with one target in reach both guns fire at it
      const aim = frontT || backT;
      if (aim) { g.fight = true; g.face = aim.x >= g.x ? 1 : -1; }
      const fire = (ox, target) => {
        const oy = g.y - 0.1;
        rt.shots.push({ x: ox, y: oy, ox, oy, tgt: target, tx: target.x, ty: target.y, dmg: cfg.dmg * dmgMult(t), speed: cfg.speed, type: "dock", splash: 0, src: t });
        if (typeof FX !== "undefined") FX.shot("dock");
      };
      if (frontT && g.cool <= 0) { fire(g.x + g.face * BOAT.gun, frontT); g.cool = cfg.cd / rateMult(t); }
      if (backT && g.cool2 <= 0) { fire(g.x - g.face * BOAT.gun, backT); g.cool2 = cfg.cd / rateMult(t); }
    }
  }
}

/* camera trap: a poacher inside what it watches (circle or beam) reveals that stretch of its route (a few tiles behind it and a good way ahead) for the rest of the day */
function rtCameras(rt) {
  for (const t of state.towers) {
    if (!TOWER_TYPES[t[2]].camera || towerHp(t) <= 0 || !isBuilt(t)) continue;
    for (const r of rt.units) {
      if (!rtActive(r) || !inTowerRange(Math.floor(r.x), Math.floor(r.y), t, [])) continue;   // circle or beam, whichever mode it is in
      const sq = Math.min(r.u.sq, rt.reveal.length - 1), seen = rt.reveal[sq], at = Math.round(r.pos);
      for (let k = Math.max(0, at - CAMERA.back); k <= Math.min(seen.length - 1, at + CAMERA.ahead); k++) seen[k] = 1;
      if (!rt.spotted.has(sq)) { rt.spotted.add(sq); rt.fx.push({ k: "txt", x: r.x, y: r.y - 0.6, text: "route spotted", age: 0 }); }
    }
  }
}

/* drone: dock -> out (fly to the target) -> lock (hover 2 s above it) -> strike -> back (fly home) -> dock. Extra attackers add drones. */
function rtDrones(rt, dt) {
  const cfg = RT_TOWER.sniper, range = TOWER_TYPES.sniper.range;
  for (const t of state.towers) {
    if (t[2] !== "sniper" || !isBuilt(t)) continue;
    const cx = t[0] + 0.5, cy = t[1] + 0.5;
    let list = rt.drones.get(t);
    if (!list) { list = []; rt.drones.set(t, list); }
    while (list.length < attackers(t)) list.push({ x: cx, y: cy, state: "dock", tgt: null, timer: 0, cool: 0 });
    if (towerHp(t) <= 0) continue;
    const grounded = t === rt.off;
    for (const d of list) {
      if (grounded && d.state !== "dock") { d.state = "back"; d.tgt = null; }
      const fly = (tx, ty) => {
        const dx = tx - d.x, dy = ty - d.y, dist = Math.hypot(dx, dy), step = cfg.speed * dt;
        if (dist <= step) { d.x = tx; d.y = ty; return true; }
        d.x += dx / dist * step; d.y += dy / dist * step;
        return false;
      };
      const valid = r => r && rtActive(r) && Math.hypot(r.x - cx, r.y - cy) <= range + 2;
      const claimed = r => { for (const l of rt.drones.values()) for (const o of l) if (o !== d && o.tgt === r) return true; return false; };
      const pick = () => rtPick(rt, t, cfg, claimed);

      if (d.state === "dock") {
        d.cool -= dt;
        if (!grounded && d.cool <= 0) {
          const target = pick();
          if (target) { d.tgt = target; d.state = "out"; } else d.cool = 0;
        }
      } else if (d.state === "out") {
        if (!valid(d.tgt)) { d.tgt = pick(); if (!d.tgt) d.state = "back"; }
        else if (fly(d.tgt.x, d.tgt.y)) { d.state = "lock"; d.timer = cfg.lock; }
      } else if (d.state === "lock") {
        if (!valid(d.tgt)) { d.tgt = pick(); d.state = d.tgt ? "out" : "back"; }
        else {
          d.x = d.tgt.x; d.y = d.tgt.y;
          d.timer -= dt;
          if (d.timer <= 0) {
            rt.fx.push({ k: "ring", x: d.tgt.x, y: d.tgt.y, r: 0.9, age: 0 });
            if (typeof FX !== "undefined") FX.shot("sniper");
            rtHurt(rt, d.tgt, cfg.dmg * dmgMult(t), t);
            d.tgt = pick();
            d.state = d.tgt ? "out" : "back";
          }
        }
      } else if (d.state === "back") {
        const next = grounded ? null : pick();
        if (next) { d.tgt = next; d.state = "out"; }
        else if (fly(cx, cy)) { d.state = "dock"; d.cool = cfg.cd / rateMult(t); }
      }
    }
  }
}

/* net launcher: poachers inside the aimed zone, the one furthest along its route first */
function rtPickZone(rt, t) {
  const [ax, ay] = aimOf(t);
  let best = null;
  for (const r of rt.units) {
    if (!rtActive(r)) continue;
    const tile = rtTile(r);
    if (!AIM_SET.has((tileX(tile) - ax) * OFFSET_STRIDE + (tileY(tile) - ay))) continue;
    if (!best || r.pos > best.pos) best = r;
  }
  return best;
}

/* is a floodlight shining on this tile? */
function rtLit(x, y) {
  for (const t of state.towers) if (TOWER_TYPES[t[2]].light && isBuilt(t) && towerHp(t) > 0 && inTowerRange(x, y, t)) return true;
  return false;
}
/* ranged shots at a poacher in forest miss part of the time, unless it stands in a floodlight's light */
function rtMiss(rt, s, r) {
  if (!s.ranged) return false;
  const tile = rtTile(r);
  if (state.terrain[tile] !== FOREST || rtLit(tileX(tile), tileY(tile)) || rtRand(rt) >= FOREST_MISS) return false;
  rt.fx.push({ k: "txt", x: r.x, y: r.y - 0.6, text: "miss", age: 0 });
  return true;
}

function rtShots(rt, dt) {
  const live = [];
  for (const s of rt.shots) {
    if (s.line) {   // piercing dart: sweeps along its line and hurts every poacher it passes through, once each
      const { dx, dy } = s.line, move = Math.min(s.speed * dt, s.line.left);
      s.ox = s.x; s.oy = s.y;
      for (const r of rt.units) {
        if (!rtActive(r) || s.hit.has(r)) continue;
        const rx = r.x - s.ox, ry = r.y - s.oy, along = rx * dx + ry * dy, lat = Math.abs(-rx * dy + ry * dx);
        if (lat > 0.5 || along < -1e-6 || along >= move) continue;
        if (!inTowerRange(tileX(rtTile(r)), tileY(rtTile(r)), s.src)) continue;
        s.hit.add(r);
        rt.fx.push({ k: "ring", x: r.x, y: r.y, r: 0.4, age: 0 });
        if (!rtMiss(rt, s, r)) {
          rtHurt(rt, r, s.dmg, s.src);
          if (rtActive(r)) r.tranq = TRANQ.time;
        }
      }
      s.x += dx * move; s.y += dy * move; s.line.left -= move;
      if (s.line.left > 1e-6) live.push(s);
      continue;
    }
    if (!s.fixed) {
      if (rtActive(s.tgt)) { s.tx = s.tgt.x; s.ty = s.tgt.y; }
      else if (!s.splash) continue;
    }
    const dx = s.tx - s.x, dy = s.ty - s.y, dist = Math.hypot(dx, dy), step = s.speed * dt;
    s.ox = s.x; s.oy = s.y;
    if (dist > step) { s.x += dx / dist * step; s.y += dy / dist * step; live.push(s); continue; }
    if (s.splash) {
      rt.fx.push({ k: "ring", x: s.tx, y: s.ty, r: s.splash, age: 0 });
      for (const r of rt.units) if (rtActive(r) && Math.hypot(r.x - s.tx, r.y - s.ty) <= s.splash && !rtMiss(rt, s, r)) rtHurt(rt, r, s.dmg, s.src);
    } else {
      rt.fx.push({ k: "ring", x: s.tx, y: s.ty, r: 0.4, age: 0 });
      if (!rtMiss(rt, s, s.tgt)) {
        rtHurt(rt, s.tgt, s.dmg, s.src);
        if (s.slow && rtActive(s.tgt)) s.tgt.tranq = TRANQ.time;
        if (s.mark && rtActive(s.tgt)) s.tgt.mark = MARK.time;
      }
    }
  }
  rt.shots = live;
}

/* field medics heal every poacher near them by a share of its max health per second */
function rtHeal(rt, dt) {
  for (const m of rt.units) {
    const tr = m.u.tr;
    if (!tr.heal || !rtActive(m)) continue;
    for (const r of rt.units) {
      if (r === m || !rtActive(r) || r.hp >= r.u.health || Math.hypot(r.x - m.x, r.y - m.y) > tr.healRange) continue;
      r.hp = Math.min(r.u.health, r.hp + r.u.health * tr.heal * dt);
    }
  }
}

function stepRealtime(rt, dt) {
  rt.t += dt;
  rtRefreshWalls(rt);
  for (const r of rt.units) rtMove(rt, r, dt);
  rtHeal(rt, dt);
  rtTowers(rt, dt);
  rtRangers(rt, dt);
  rtBoats(rt, dt);
  rtCameras(rt);
  rtDrones(rt, dt);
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