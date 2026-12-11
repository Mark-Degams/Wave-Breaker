"use strict";

/* FX: sound, coin popups, banners, particles, weather visuals, wildlife, shop drag-and-drop, day summary.
   It only plays and draws things. Game rules stay in engine.js / realtime.js, which call FX.* behind
   `typeof FX !== "undefined"` guards so the headless sim still runs without this file. */

/* ===== SOUND: tiny WebAudio blips, no asset files ===== */
const SFX = (() => {
  let ac = null, on = true, volume = 1;
  const last = {};
  try {
    on = localStorage.getItem("wavebreaker-sfx") !== "0";
    const v = parseFloat(localStorage.getItem("wavebreaker-vol"));
    if (v >= 0 && v <= 1) volume = v;
  } catch (e) { /* storage blocked */ }

  function ctxOf() {
    if (!ac) {
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
    }
    if (ac.state === "suspended") ac.resume();
    return ac;
  }
  function tone(f, dur, type, vol, to, delay) {
    if (!on || volume <= 0) return;
    const a = ctxOf();
    if (!a) return;
    const t0 = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type || "square";
    o.frequency.setValueAtTime(f, t0);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dur);
    g.gain.setValueAtTime((vol || 0.04) * volume, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(a.destination);
    o.start(t0); o.stop(t0 + dur + 0.03);
  }
  function gate(key, ms) {
    const n = performance.now();
    if (n - (last[key] || 0) < ms) return false;
    last[key] = n;
    return true;
  }
  return {
    get on() { return on; },
    get volume() { return volume; },
    setVolume(v, preview) {
      volume = Math.max(0, Math.min(1, v));
      try { localStorage.setItem("wavebreaker-vol", String(volume)); } catch (e) { /* ignore */ }
      if (preview && on) tone(660, 0.06, "square", 0.04);
    },
    toggle() {
      on = !on;
      try { localStorage.setItem("wavebreaker-sfx", on ? "1" : "0"); } catch (e) { /* ignore */ }
      if (on) tone(660, 0.08, "square", 0.04);
      return on;
    },
    shot(type) {
      if (type === "cannon") { if (gate("cannon", 120)) tone(160, 0.2, "sawtooth", 0.05, 50); }
      else if (type === "sniper") { if (gate("sniper", 120)) tone(1200, 0.18, "sawtooth", 0.05, 200); }
      else if (gate("shot", 90)) tone(type === "watch" ? 900 : 650, 0.05, "square", type === "post" ? 0.012 : 0.02, 350);
    },
    kill() {
      if (!gate("kill", 50)) return;
      tone(260, 0.09, "square", 0.04, 110);
      tone(988, 0.07, "square", 0.035, 0, 0.07);
      tone(1319, 0.12, "square", 0.035, 0, 0.13);
    },
    pop() { if (gate("pop", 50)) tone(240, 0.1, "square", 0.04, 100); },
    fizzle() { if (gate("fizzle", 80)) tone(300, 0.25, "triangle", 0.04, 90); },
    escape() { tone(220, 0.35, "sawtooth", 0.07, 70); tone(165, 0.35, "sawtooth", 0.06, 55, 0.12); },
    place() { tone(320, 0.06, "square", 0.04, 520); },
    built() { [523, 659, 784].forEach((f, i) => tone(f, 0.1, "square", 0.035, 0, i * 0.07)); },
    deny() { tone(150, 0.12, "square", 0.04, 110); },
    boss() { tone(90, 0.4, "sawtooth", 0.08, 40); },
    thunder() { tone(70, 0.7, "sawtooth", 0.08, 28); },
    banner(kind) {
      if (kind === "boss") { tone(110, 0.5, "sawtooth", 0.07, 80); tone(104, 0.5, "sawtooth", 0.06, 70, 0.25); }
      else { tone(520, 0.1, "square", 0.035); tone(780, 0.14, "square", 0.035, 0, 0.1); }
    }
  };
})();

const FX = (() => {
  const R = Math.random;
  const parts = [], rings = [], marks = [], sky = [], animals = [];
  let skyType = "", flash = 0, flashCool = 6, fogSprite = null;
  let shakeT = 0, shakeDur = 1, shakeMag = 0, flying = 0;
  const curType = () => (state.weather && state.weather[state.wave] ? state.weather[state.wave].type : "clear");

  /* ---------- particles, rings, screen shake ---------- */
  function burst(x, y, n, colors, speed, life, grav) {
    for (let i = 0; i < n; i++) {
      const a = R() * Math.PI * 2, s = speed * (0.4 + R() * 0.8);
      parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - speed * 0.3, age: 0, life: life * (0.6 + R() * 0.6), c: colors[i % colors.length], sz: 1 + R() * 1.6, g: grav || 0 });
    }
    if (parts.length > 400) parts.splice(0, parts.length - 400);
  }
  function shake(mag, dur) { shakeMag = mag; shakeDur = dur; shakeT = dur; }
  function redFlash() {
    let el = $("fxFlash");
    if (!el) { el = document.createElement("div"); el.id = "fxFlash"; document.body.appendChild(el); }
    el.classList.remove("go"); void el.offsetWidth; el.classList.add("go");
    const h = $("hud");
    if (h) { h.classList.remove("hit"); void h.offsetWidth; h.classList.add("hit"); }
  }

  /* ---------- gold: "+N" next to the coin, plus coins flying into the box ---------- */
  let popEl = null, popTotal = 0, popTimer = 0;
  function goldGain(n) {
    if (!n) return;
    if (!popEl) { popEl = document.createElement("span"); popEl.id = "goldPop"; $("goldBox").appendChild(popEl); }
    popTotal += n;
    popEl.textContent = "+" + popTotal;
    popEl.classList.remove("show"); void popEl.offsetWidth; popEl.classList.add("show");
    clearTimeout(popTimer);
    popTimer = setTimeout(() => { popEl.classList.remove("show"); popTotal = 0; }, 1100);
    const c = $("coinIcon");
    c.classList.remove("pulse"); void c.offsetWidth; c.classList.add("pulse");
  }
  function flyCoin(tx, ty) {
    if (flying >= 14 || !SPRITES.cache.coin) return;
    const box = canvas.getBoundingClientRect(), to = $("coinIcon").getBoundingClientRect();
    const x0 = box.left + tx / GRID * box.width, y0 = box.top + ty / GRID * box.height;
    const el = document.createElement("canvas");
    el.width = el.height = 16;
    el.className = "fly-coin";
    const g = el.getContext("2d");
    g.imageSmoothingEnabled = false;
    g.drawImage(SPRITES.cache.coin, 0, 0);
    el.style.left = x0 + "px";
    el.style.top = y0 + "px";
    document.body.appendChild(el);
    flying++;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      el.style.transform = `translate(${to.left + to.width / 2 - x0}px, ${to.top + to.height / 2 - y0}px) scale(0.8)`;
      el.style.opacity = "0.9";
    }));
    setTimeout(() => { el.remove(); flying--; }, 650);
  }

  /* ---------- banners: a stack that stays up for the whole build phase and is cleared when the day starts.
     Pass ms for one that should fade by itself. ---------- */
  let bStack = null, bNext = 0;
  const stack = () => {
    if (!bStack) { bStack = document.createElement("div"); bStack.id = "fxBanners"; document.body.appendChild(bStack); }
    return bStack;
  };
  function dropBanner(el) {
    el.classList.remove("in"); el.classList.add("out");
    setTimeout(() => el.remove(), 380);
  }
  function banner(title, sub, kind, ms) {
    const el = document.createElement("div");
    el.className = "fx-banner " + (kind || "");
    el.innerHTML = `<b>${title}</b><span>${sub || ""}</span>`;
    showBanner(el, kind, ms);
  }
  function showBanner(el, kind, ms) {
    stack().appendChild(el);
    // banners that arrive together slide in one after another
    const now = performance.now(), wait = Math.max(0, bNext - now);
    bNext = now + wait + 220;
    setTimeout(() => { el.classList.add("in"); SFX.banner((kind || "").startsWith("boss") ? "boss" : ""); }, wait + 30);
    if (ms) setTimeout(() => dropBanner(el), wait + ms);
  }
  function clearBanners(now) {
    for (const el of [...stack().children]) { if (now) el.remove(); else dropBanner(el); }
    if (now) { bNext = 0; pendingNotes.length = 0; }
  }
  /* extra messages for the coming day banner (e.g. "the poachers adapt"); dayStart() merges them into its one banner */
  const pendingNotes = [];
  function note(title, sub, kind) { pendingNotes.push({ title, sub, kind }); }
  const KIND_RANK = ["day", "weather", "adapt", "boss"];
  /* several messages in one banner: the first is the headline, the rest are rows underneath */
  function mergedBanner(items) {
    if (items.length === 1) { const [i] = items; banner(i.title, i.sub, i.kind); return; }
    const top = items.reduce((a, b) => KIND_RANK.indexOf(b.kind.split(" ")[0]) > KIND_RANK.indexOf(a.kind.split(" ")[0]) ? b : a);
    const el = document.createElement("div");
    el.className = "fx-banner merged " + top.kind;
    const [head, ...rest] = items;
    el.innerHTML = `<b>${head.title}</b><span>${head.sub || ""}</span>` +
      rest.map(i => `<div class="fx-row ${i.kind}"><b>${i.title}</b><span>${i.sub || ""}</span></div>`).join("");
    showBanner(el, top.kind);
  }
  function dayStart(wave) {
    const units = waveUnits(wave), squads = new Set(units.map(u => u.sq)).size;
    const items = [{ title: "DAY " + (wave + 1), sub: units.length + " poachers" + (squads > 1 ? " in " + squads + " squads" : "") + " incoming", kind: "day" }];
    const boss = units.find(u => u.trait === "boss" || u.trait === "warlord");
    if (boss) items.push({ title: "!! " + boss.tr.name.toUpperCase() + " INCOMING !!", sub: "Armored. Costs " + boss.tr.leak + " wildlife if it escapes", kind: "boss" });
    const swaps = (state.counter && state.counter[wave]) || [];
    if (swaps.length) items.push({ title: "THEY STUDIED YOUR DEFENCE", sub: swaps.map(([trait, n]) => n + " " + TRAITS[trait].name + (n > 1 ? "s" : "")).join(", ") + " join the raid", kind: "adapt" });
    const type = curTypeAt(wave), prev = wave > 0 ? curTypeAt(wave - 1) : "clear";
    if (type !== prev) items.push({ title: type === "clear" ? "CLEAR SKIES" : WEATHER[type].name.toUpperCase(), sub: WEATHER[type].note, kind: "weather " + type });
    items.push(...pendingNotes.splice(0));
    mergedBanner(items);
  }
  const curTypeAt = w => (state.weather && state.weather[w] ? state.weather[w].type : "clear");

  /* ---------- day summary card ---------- */
  let sumEl = null, sumTimer = 0;
  function hideSummary() { clearTimeout(sumTimer); if (sumEl) sumEl.hidden = true; }
  function summary(fin, rt) {
    if (!sumEl) {
      sumEl = document.createElement("div");
      sumEl.id = "daySummary";
      sumEl.onclick = hideSummary;
      document.body.appendChild(sumEl);
    }
    const bounty = rt.bounty || 0, gold = fin.earned + bounty;
    let mvp = null, bk = -1, bd = -1;
    for (const t of new Set([...rt.kills.keys(), ...rt.credit.keys()])) {
      const k = rt.kills.get(t) || 0, dmg = rt.credit.get(t) || 0;
      if (k > bk || (k === bk && dmg > bd)) { mvp = t; bk = k; bd = dmg; }
    }
    const row = (k, v, cls) => `<div class="ds-row"><span>${k}</span><b${cls ? ` class="${cls}"` : ""}>${v}</b></div>`;
    const dry = fin.thirsty + fin.starved;
    sumEl.innerHTML = `<h3>Day ${state.wave} cleared</h3>` +
      row("Poachers", fin.total) +
      row("Stopped by rangers", fin.stopped, "good") +
      (dry ? row("Ran out of supplies", dry) : "") +
      row("Escaped", fin.leaked, fin.leaked ? "bad" : "") +
      (fin.lost ? row("Wildlife lost", fin.lost, "bad") : "") +
      row("Gold earned", "+$" + gold, "gold") +
      (bounty ? `<div class="ds-sub">$${fin.earned} income + $${bounty} from kills</div>` : "") +
      (mvp ? `<div class="ds-mvp"><span>MVP</span><b>${TOWER_TYPES[mvp[2]].name}</b><i>${bk} kill${bk === 1 ? "" : "s"} · ${Math.round(bd)} damage</i></div>` : "") +
      `<div class="ds-hint">click to close</div>`;
    sumEl.hidden = false;
    sumEl.style.animation = "none"; void sumEl.offsetWidth; sumEl.style.animation = "";
    clearTimeout(sumTimer);
    sumTimer = setTimeout(hideSummary, 14000);
    if (mvp && state.towers.includes(mvp)) marks.push({ x: mvp[0], y: mvp[1], t: 6 });
    if (fin.earned) setTimeout(() => goldGain(fin.earned), 700);
  }

  /* ---------- hooks called by the game ---------- */
  function died(r, cause) {
    if (cause === "tower") {
      const big = r.u.trait === "boss" || r.u.trait === "warlord", gain = DIFFICULTY[state.depth].kill;
      burst(r.x, r.y, big ? 26 : 10, ["#f3f4f6", "#fbbf24", "#9ca3af"], big ? 4.5 : 3, 0.6, 5);
      rings.push({ x: r.x, y: r.y, r: big ? 2.2 : 0.9, age: 0, life: 0.35, c: "251,191,36" });
      if (gain > 0) { goldGain(gain); flyCoin(r.x, r.y); SFX.kill(); } else SFX.pop();
      if (big) { shake(5, 0.45); SFX.boss(); }
    } else {
      burst(r.x, r.y, 8, cause === "thirst" ? ["#38bdf8", "#bae6fd"] : ["#fbbf24", "#fde68a"], 1.6, 0.7, 2);
      SFX.fizzle();
    }
  }
  function escaped(r) {
    const big = r.u.tr.leak > 1;
    burst(r.x, r.y, big ? 16 : 7, ["#ef4444", "#fca5a5"], 2.2, 0.5, 0);
    shake(big ? 6 : 3, 0.3);
    redFlash();
    SFX.escape();
  }
  function placed(x, y) {
    burst(x + 0.5, y + 0.8, 9, ["#c9a87c", "#8d6e63", "#e7c98f"], 1.4, 0.55, 2);
    SFX.place();
  }
  function built(t) {
    rings.push({ x: t[0] + 0.5, y: t[1] + 0.5, r: 1.1, age: 0, life: 0.4, c: "109,187,82" });
    burst(t[0] + 0.5, t[1] + 0.5, 10, ["#fde68a", "#6dbb52", "#ffffff"], 2.2, 0.5, 0);
    SFX.built();
  }

  /* ---------- weather visuals (canvas coordinates) ---------- */
  function initSky(type) {
    skyType = type;
    sky.length = 0;
    const n = { storm: 150, cold: 110, fog: 8, heat: 7, drought: 50 }[type] || 0;
    for (let i = 0; i < n; i++) {
      if (type === "storm") sky.push({ x: R() * (BASE_PX + 120), y: R() * BASE_PX, v: 420 + R() * 220, l: 6 + R() * 6 });
      else if (type === "cold") sky.push({ x: R() * BASE_PX, y: R() * BASE_PX, v: 22 + R() * 30, s: 1 + (R() * 1.5 | 0), ph: R() * 6 });
      else if (type === "fog") sky.push({ x: R() * BASE_PX, y: R() * BASE_PX, r: 90 + R() * 80, v: 6 + R() * 10 });
      else if (type === "heat") sky.push({ y: R() * BASE_PX, h: 6 + R() * 10, ph: R() * 6, v: 8 + R() * 8 });
      else sky.push({ x: R() * BASE_PX, y: R() * BASE_PX, v: 30 + R() * 30, s: 1 + (R() * 1.2 | 0), ph: R() * 6 });
    }
  }
  function tickSky(dt) {
    const type = curType();
    if (type !== skyType) initSky(type);
    for (const p of sky) {
      if (type === "storm") {
        p.y += p.v * dt; p.x -= p.v * 0.25 * dt;
        if (p.y > BASE_PX) { p.y = -10; p.x = R() * (BASE_PX + 120); }
      } else if (type === "cold") {
        p.y += p.v * dt; p.ph += dt; p.x += Math.sin(p.ph) * 10 * dt;
        if (p.y > BASE_PX) { p.y = -4; p.x = R() * BASE_PX; }
      } else if (type === "fog") {
        p.x += p.v * dt;
        if (p.x - p.r > BASE_PX) p.x = -p.r;
      } else if (type === "heat") {
        p.ph += dt * 2; p.y -= p.v * dt;
        if (p.y + p.h < 0) p.y = BASE_PX;
      } else if (type === "drought") {
        p.x += p.v * dt; p.ph += dt; p.y += Math.sin(p.ph * 2) * 8 * dt;
        if (p.x > BASE_PX) { p.x = -4; p.y = R() * BASE_PX; }
      }
    }
    if (type === "storm") {
      flashCool -= dt;
      if (flashCool <= 0) { flash = 0.14; flashCool = 7 + R() * 9; if (state.phase === "run") SFX.thunder(); }
    }
    if (flash > 0) flash -= dt;
  }
  function drawSky(c) {
    const type = skyType;
    if (!sky.length && !(type === "storm" && flash > 0)) return;
    if (type === "storm") {
      c.strokeStyle = "rgba(190, 210, 255, 0.5)";
      c.lineWidth = 1;
      c.beginPath();
      for (const p of sky) { c.moveTo(p.x, p.y); c.lineTo(p.x - p.l * 0.25, p.y + p.l); }
      c.stroke();
      if (flash > 0) { c.fillStyle = `rgba(255, 255, 255, ${flash / 0.14 * 0.2})`; c.fillRect(0, 0, BASE_PX, BASE_PX); }
    } else if (type === "cold") {
      c.fillStyle = "rgba(255, 255, 255, 0.85)";
      for (const p of sky) c.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
    } else if (type === "fog") {
      if (!fogSprite) {   // one soft puff baked once, scaled per cloud
        fogSprite = document.createElement("canvas");
        fogSprite.width = fogSprite.height = 128;
        const g = fogSprite.getContext("2d"), grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
        grad.addColorStop(0, "rgba(240, 244, 248, 0.16)");
        grad.addColorStop(1, "rgba(240, 244, 248, 0)");
        g.fillStyle = grad;
        g.fillRect(0, 0, 128, 128);
      }
      c.imageSmoothingEnabled = true;
      for (const p of sky) c.drawImage(fogSprite, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
      c.imageSmoothingEnabled = false;
    } else if (type === "heat") {
      for (const p of sky) {
        c.fillStyle = `rgba(255, 210, 140, ${0.035 + 0.03 * Math.sin(p.ph)})`;
        c.fillRect(Math.sin(p.ph * 1.3) * 6, Math.round(p.y), BASE_PX, p.h);
      }
    } else if (type === "drought") {
      c.fillStyle = "rgba(214, 180, 120, 0.5)";
      for (const p of sky) c.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
    }
  }

  /* ---------- wildlife: wander, and scatter when poachers come close ---------- */
  const WALK = new Set([OPEN, FOREST, DESERT, SNOW]);
  function animalOK(x, y) {
    if (x < 1 || y < 1 || x >= GRID - 1 || y >= GRID - 1) return false;
    if (!WALK.has(state.terrain[tileId(x, y)])) return false;
    if (towerAt(x, y)) return false;
    return true;
  }
  function spawnAnimals() {
    animals.length = 0;
    for (let tries = 0; animals.length < 10 && tries < 500; tries++) {
      const x = 2 + (R() * (GRID - 4) | 0), y = 2 + (R() * (GRID - 4) | 0);
      if (!animalOK(x, y)) continue;
      animals.push({ x: x + 0.5, y: y + 0.5, kind: R() < 0.55 ? 0 : 1, face: R() < 0.5 ? 1 : -1, dx: 0, dy: 0, wp: null, idle: R() * 3, fear: 0, anim: 0, moving: false });
    }
  }
  function moveAnimal(a, dx, dy, step) {
    const nx = a.x + dx * step, ny = a.y + dy * step;
    if (animalOK(Math.floor(nx), Math.floor(ny))) { a.x = nx; a.y = ny; }
    else if (animalOK(Math.floor(nx), Math.floor(a.y))) a.x = nx;
    else if (animalOK(Math.floor(a.x), Math.floor(ny))) a.y = ny;
    else {
      a.wp = null;
      const t = a.dx; a.dx = -a.dy; a.dy = t;
      return;
    }
    a.moving = true;
    a.anim += step;
    if (Math.abs(dx) > 0.1) a.face = dx > 0 ? 1 : -1;
  }
  function tickAnimals(dt) {
    const units = state.rt ? state.rt.units.filter(u => u.state === "walk") : [];
    for (const a of animals) {
      let fx = 0, fy = 0, scared = false;
      for (const u of units) {
        const dx = a.x - u.x, dy = a.y - u.y, d = Math.hypot(dx, dy);
        if (d < 4.5) { scared = true; fx += dx / (d + 0.1); fy += dy / (d + 0.1); }
      }
      a.moving = false;
      if (scared) {
        a.fear = 0.9;
        const n = Math.hypot(fx, fy) || 1;
        a.dx = fx / n; a.dy = fy / n;
      } else a.fear = Math.max(0, a.fear - dt);
      if (a.fear > 0) {
        moveAnimal(a, a.dx, a.dy, 3.4 * dt);
      } else if (a.wp) {
        const dx = a.wp[0] - a.x, dy = a.wp[1] - a.y, d = Math.hypot(dx, dy);
        if (d < 0.1) { a.wp = null; a.idle = 1 + R() * 3; }
        else moveAnimal(a, dx / d, dy / d, 0.8 * dt);
      } else if ((a.idle -= dt) <= 0) {
        const wx = a.x + (R() * 2 - 1) * 3, wy = a.y + (R() * 2 - 1) * 3;
        if (animalOK(Math.floor(wx), Math.floor(wy))) a.wp = [wx, wy]; else a.idle = 0.5;
      }
    }
  }
  function drawAnimal(c, a) {
    const px = Math.round(a.x * TILE), py = Math.round(a.y * TILE);
    c.save();
    c.translate(px, py);
    c.scale(a.face, 1);
    c.fillStyle = "rgba(0, 0, 0, 0.22)";
    c.fillRect(-4, 3, 8, 1);
    if (a.kind === 0) {
      const f = a.moving ? Math.floor(a.anim * 2) % 2 : 0;
      c.fillStyle = "#5b3a1e";
      c.fillRect(-3 + f, 1, 1, 3); c.fillRect(2 - f, 1, 1, 3);
      c.fillStyle = "#a9743c";
      c.fillRect(-4, -3, 8, 4); c.fillRect(3, -6, 3, 4); c.fillRect(4, -6, 3, 3);
      c.fillStyle = "#d9b68a";
      c.fillRect(-4, 0, 8, 1); c.fillRect(-5, -3, 1, 2);
      c.fillStyle = "#1e242b";
      c.fillRect(6, -5, 1, 1);
      c.fillStyle = "#e7d7b0";
      c.fillRect(4, -8, 1, 2); c.fillRect(6, -8, 1, 2);
    } else {
      const hop = a.moving ? -Math.abs(Math.sin(a.anim * 3)) * 2 : 0;
      c.translate(0, Math.round(hop));
      c.fillStyle = "#b8a99a";
      c.fillRect(-2, -1, 4, 3); c.fillRect(2, -2, 2, 2);
      c.fillRect(2, -5, 1, 3); c.fillRect(3, -5, 1, 3);
      c.fillStyle = "#f3f4f6";
      c.fillRect(-3, 0, 1, 1);
      c.fillStyle = "#1e242b";
      c.fillRect(3, -2, 1, 1);
    }
    c.restore();
    if (a.fear > 0) {
      c.fillStyle = "#fde047";
      c.fillRect(px - 1, py - 13, 2, 4);
      c.fillRect(px - 1, py - 8, 2, 1);
    }
  }

  /* ---------- per-frame update and the two draw hooks render.js calls ---------- */
  function update(dt) {
    for (const p of parts) { p.age += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    for (let i = parts.length - 1; i >= 0; i--) if (parts[i].age >= parts[i].life) parts.splice(i, 1);
    for (const r of rings) r.age += dt;
    for (let i = rings.length - 1; i >= 0; i--) if (rings[i].age >= rings[i].life) rings.splice(i, 1);
    for (const m of marks) m.t -= dt;
    for (let i = marks.length - 1; i >= 0; i--) if (marks[i].t <= 0) marks.splice(i, 1);
    tickSky(dt);
    tickAnimals(dt);
    if (shakeT > 0) {
      shakeT -= dt;
      const k = Math.max(0, shakeT / shakeDur) * shakeMag;
      canvas.style.translate = shakeT > 0 ? `${(R() * 2 - 1) * k}px ${(R() * 2 - 1) * k}px` : "";
    }
  }
  function drawGround(c) { for (const a of animals) drawAnimal(c, a); }
  function drawAir(c) {
    for (const r of rings) {
      const life = r.age / r.life;
      c.strokeStyle = `rgba(${r.c}, ${1 - life})`;
      c.lineWidth = 1.5;
      c.beginPath();
      c.arc(r.x * TILE, r.y * TILE, r.r * TILE * (0.4 + 0.6 * life), 0, Math.PI * 2);
      c.stroke();
    }
    for (const p of parts) {
      c.globalAlpha = Math.max(0, 1 - p.age / p.life);
      c.fillStyle = p.c;
      c.fillRect(Math.round(p.x * TILE - p.sz / 2), Math.round(p.y * TILE - p.sz / 2), p.sz, p.sz);
    }
    c.globalAlpha = 1;
    for (const m of marks) {
      const pulse = 0.5 + 0.5 * Math.sin(performance.now() / 160);
      c.strokeStyle = `rgba(253, 224, 71, ${0.5 + 0.5 * pulse})`;
      c.lineWidth = 1.5;
      c.strokeRect(m.x * TILE - 1, m.y * TILE - 1, TILE + 2, TILE + 2);
      drawPixelText("MVP", m.x * TILE + 1, m.y * TILE - 8, "#fde047");
    }
    drawSky(c);
  }

  function reset() {
    parts.length = 0; rings.length = 0; marks.length = 0;
    clearBanners(true);
    hideSummary();
    skyType = "";
    canvas.style.translate = "";
    animals.length = 0;
    if (state.phase !== "home" && state.terrain && state.terrain.length) spawnAnimals();
  }

  /* ---------- drag a tower from the shop onto the map ---------- */
  function spotOk(x, y, type) {
    const def = TOWER_TYPES[type], [ox, oy] = originFor(type, x, y);
    if (def.shell) return inBounds(x, y) && shieldable(towerAt(x, y)) && state.gold >= towerPrice(type);
    return inBounds(x, y) && canPlace(type, ox, oy) &&
           !(def.max && ownedCount(state.towers, type) >= def.max) &&
           state.gold >= towerPrice(type);
  }
  (function initDrag() {
    const shop = $("shop");
    let d = null, ghost = null, suppress = false, queued = false;

    const overMap = e => document.elementFromPoint(e.clientX, e.clientY) === canvas;
    const redraw = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; draw(); }); } };

    function stop(cancelled) {
      if (!d) return;
      if (ghost) ghost.remove();
      ghost = null;
      d.btn.classList.remove("dragging");
      document.body.classList.remove("fx-dragging");
      const was = d.active;
      d = null;
      if (was) { suppress = true; setTimeout(() => { suppress = false; }, 0); }
      if (cancelled) { state.hover = null; draw(); }
    }
    function begin(e) {
      d.active = true;
      state.selected = d.type;
      state.aiming = null;
      d.btn.classList.add("dragging");
      document.body.classList.add("fx-dragging");
      ghost = document.createElement("canvas");
      ghost.width = ghost.height = 16;
      ghost.className = "fx-ghost";
      const g = ghost.getContext("2d");
      g.imageSmoothingEnabled = false;
      const spr = SPRITES.cache[SHOP_SPRITE[d.type]];
      if (spr) g.drawImage(spr, 0, 0);
      document.body.appendChild(ghost);
    }
    function move(e) {
      ghost.style.left = e.clientX + "px";
      ghost.style.top = e.clientY + "px";
      if (overMap(e)) {
        const [x, y] = tileFromEvent(e);
        state.hover = inBounds(x, y) ? [x, y] : null;
        ghost.classList.toggle("bad", !state.hover || !spotOk(x, y, d.type));
      } else {
        state.hover = null;
        ghost.classList.remove("bad");
      }
      redraw();
    }

    shop.addEventListener("pointerdown", e => {
      const btn = e.target.closest(".tower-btn");
      if (!btn || btn.dataset.type === "hand" || e.target.closest(".info-dot") || e.button > 0) return;
      if (!["setup", "place", "run"].includes(state.phase)) return;
      d = { btn, type: btn.dataset.type, sx: e.clientX, sy: e.clientY, id: e.pointerId, active: false };
    });
    window.addEventListener("pointermove", e => {
      if (!d || e.pointerId !== d.id) return;
      if (!d.active) {
        if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 8) return;
        begin(e);
      }
      move(e);
    });
    window.addEventListener("pointerup", e => {
      if (!d || e.pointerId !== d.id) return;
      if (!d.active) { d = null; return; }
      const type = d.type, onMap = overMap(e);
      let ok = false;
      if (onMap) { const [x, y] = tileFromEvent(e); ok = spotOk(x, y, type); }
      stop(false);
      if (onMap) {
        state.selected = type;
        handleCanvasClick(e);
        if (!ok) SFX.deny();
      } else { state.hover = null; draw(); }
    });
    window.addEventListener("pointercancel", e => { if (d && e.pointerId === d.id) stop(true); });
    window.addEventListener("keydown", e => { if (d && d.active && e.code === "Space") stop(true); }, true);
    /* the click that follows a drag must not re-select anything */
    shop.addEventListener("click", e => { if (suppress) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  })();

  /* ---------- pause-menu settings: sound on/off, volume, fullscreen (+ M key for sound) ---------- */
  (function initSettings() {
    const snd = $("soundToggle"), vol = $("volumeSlider"), volText = $("volumeText"), fs = $("fsToggle");
    if (!snd || !vol || !fs) return;
    const setSwitch = (btn, v) => { btn.textContent = v ? "On" : "Off"; btn.classList.toggle("on", v); btn.setAttribute("aria-checked", v); };
    const sync = () => {
      setSwitch(snd, SFX.on);
      vol.value = Math.round(SFX.volume * 100);
      volText.textContent = vol.value + "%";
      vol.disabled = !SFX.on;
      setSwitch(fs, !!document.fullscreenElement);
    };
    snd.onclick = () => { SFX.toggle(); sync(); };
    vol.oninput = () => { SFX.setVolume(vol.value / 100, true); volText.textContent = vol.value + "%"; };
    vol.onchange = () => vol.blur();   // so the keys still work after dragging
    /* Browsers always keep Esc as the way out of fullscreen and always show their own notice; a page cannot remove that.
       In Chromium the Keyboard Lock API lets the page take Esc while fullscreen: a quick press no longer exits (the game
       gets it), and holding Esc for about a second still does, as a safety exit. Elsewhere this is a harmless no-op. */
    fs.onclick = async () => {
      if (!document.fullscreenElement) {
        try {
          await document.documentElement.requestFullscreen?.();
          await navigator.keyboard?.lock?.(["Escape"]);
        } catch (e) { /* denied or unsupported */ }
      } else {
        try { navigator.keyboard?.unlock?.(); await document.exitFullscreen?.(); } catch (e) { /* ignore */ }
      }
    };
    if (!document.documentElement.requestFullscreen) fs.disabled = true;
    document.addEventListener("fullscreenchange", sync);
    new MutationObserver(sync).observe($("pauseMenu"), { attributes: true, attributeFilter: ["hidden"] });
    sync();
  })();

  /* ---------- own animation loop: keeps weather and wildlife moving between waves ---------- */
  let lastT = performance.now(), acc = 0;
  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min(0.1, Math.max(0, (now - lastT) / 1000));
    lastT = now;
    if (state.phase === "home" || !state.weather || !state.weather.length) return;
    if ((typeof paused !== "undefined" && paused) || (typeof loadingBusy !== "undefined" && loadingBusy)) return;
    update(dt);
    // during a day runFrame already redraws every frame; otherwise redraw about 24 times a second
    if (state.phase !== "run" && state.phase !== "over" && (acc += dt) >= 1 / 24) { acc = 0; draw(null, true); }
  }
  requestAnimationFrame(tick);

  return { reset, banner, note, clearBanners, hideSummary, goldGain, dayStart, summary, died, escaped, placed, built, shot: SFX.shot, drawGround, drawAir, sfx: SFX };
})();