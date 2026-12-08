"use strict";

/* If js/planner.js did not load (for example index.html has no script tag for it), the game still starts and the AI plans
   on the main thread, with a console warning. With planner.js loaded this is just the real Planner. */
const PlannerSafe = typeof Planner !== "undefined" ? Planner : (() => {
  console.warn("[game] js/planner.js is not loaded: add <script src=\"js/planner.js\"></script> after js/engine.js in index.html. Planning on the main thread.");
  return {
    cancel() {},
    lock(opts) {
      return new Promise(resolve => setTimeout(() => {
        extendTimeline(state.wave + SPAWN_LOOKAHEAD);
        state.bought = []; state.boughtAt = [];
        state.counter[state.wave] = counterPicks(state.towers, state.wave);
        const r = runPlan(state.towers, state.depth, opts.alphaBeta, state.wave, state.gold, PLAN_BUDGET_MS, opts.compare);
        state.plan = r.plan; state.candidates = r.candidates;
        resolve({ plan: r.plan, nodes: r.nodes, ms: r.ms, reached: r.reached, other: r.other, depth: state.depth });
      }, 0));
    }
  };
})();

let lastFrame = 0, simSpeed = 1;
const SPEEDS = [1, 2, 4];
function resetSpeed() { simSpeed = 1; $("speedBtn").textContent = "1\u00d7"; }

let paused = false;
function setPaused(on) {
  paused = on;
  $("pauseMenu").hidden = !on;
  if (on) closeInspect();
}

/* the loading screen reuses the home scene: a copy of its SVG with every id renamed so nothing clashes */
(function () {
  const src = document.querySelector("#home .scene-bg");
  if (!src) return;
  const html = src.outerHTML
    .replace(/id="([^"]+)"/g, 'id="ld-$1"')
    .replace(/url\(#([^)]+)\)/g, 'url(#ld-$1)')
    .replace(/href="#([^"]+)"/g, 'href="#ld-$1"');
  $("loading").insertAdjacentHTML("afterbegin", html + '<div class="ld-shade"></div>');
})();

function showHome() {
  setPaused(false);
  closeInspect();
  state.phase = "home";
  PlannerSafe.cancel();
  state.planPending = false;
  FX.reset();
  state.rt = null;
  document.querySelector(".wrap").classList.remove("big");
  $("game").hidden = true;
  $("home").hidden = false;
}

let loadingBusy = false;
function runLoading(stages) {
  loadingBusy = true;
  $("loading").hidden = false;
  $("loadingFill").style.transform = "scaleX(0)";
  let i = 0;
  const finish = () => { $("loading").hidden = true; loadingBusy = false; };
  const next = () => {
    if (i >= stages.length) {
      $("loadingFill").style.transform = "scaleX(1)";
      setTimeout(finish, 250);
      return;
    }
    const [text, frac, fn] = stages[i++];
    $("loadingText").textContent = text;
    $("loadingFill").style.transform = `scaleX(${frac})`;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      try { fn(); } catch (e) { finish(); throw e; }
      next();
    }));
  };
  next();
}

function startGame(depth) {
  state.depth = depth;
  document.querySelector(".wrap").classList.add("big");
  $("home").hidden = true;
  $("game").hidden = false;
  newGame();
}

function weatherNote(wave) {
  const f = state.weather[wave];
  return f.type === "clear" ? "" : ` Weather: ${WEATHER[f.type].name}. ${WEATHER[f.type].note}`;
}

/* The AI plans in the background (js/planner.js) from a snapshot taken right now, so it never sees what you build
   afterwards. It may use the whole build window; the day cannot start until it has locked its hidden route.
   Resolves to a description of the lock, or null if the game was restarted meanwhile. */
async function lockPlan() {
  const alphaBeta = $("alphaBeta").checked, wave = state.wave;
  state.planPending = true;
  let r;
  try {
    r = await PlannerSafe.lock({ alphaBeta, compare: state.depth <= 2 && wave === 0 });
  } catch (e) {
    state.planPending = false;
    throw e;
  }
  if (!r) return null;
  state.planPending = false;
  const squads = state.plan.routes.length;
  const comparison = r.other != null ? ` (${alphaBeta ? "without" : "with"} alpha-beta: ${r.other})` : "";
  const depthNote = r.reached < r.depth ? `, searched ${r.reached} of ${r.depth} days ahead before the time limit` : "";
  return `Day ${wave + 1}: ${waveSummary(wave)}` + (squads > 1 ? `, split into ${squads} squads` : "") + "." +
         weatherNote(wave) +
         ` The AI locked ${squads > 1 ? "hidden routes" : "a hidden route"}: ${r.nodes} nodes in ${r.ms.toFixed(0)} ms${comparison}${depthNote}.`;
}

function newGame() {
  resetSpeed();
  PlannerSafe.cancel();
  state.planPending = false;
  runLoading([
    ["Generating the reserve...", 0.5, () => { newMatch(state.depth); FX.reset(); }],
    ["Deploying rangers...", 1, finishNewGame]
  ]);
}

function finishNewGame() {
  setShopOpen(true);
  state.countdown = SETUP_SECONDS;
  state.message = `You have $${state.gold}. Day 1 starts in ${SETUP_SECONDS} s, or press Start. ` +
                  "The green box is where poachers are dropped off. They must reach any edge and need waterholes and caches on the way. " +
                  "You cannot build on the 3x3 around a waterhole, or on the 4 tiles touching a cache. ";
  draw();
  // the poachers plot in the background while you build; Start unlocks when they are done
  const base = state.message;
  lockPlan().then(lock => { if (lock) state.message = base + lock; });
  FX.dayStart(state.wave);   // day / boss / weather banners as the build phase opens
}

function tileFromEvent(event) {
  const box = canvas.getBoundingClientRect();
  return [Math.floor((event.clientX - box.left) / box.width * GRID), Math.floor((event.clientY - box.top) / box.height * GRID)];
}

const canBuildPhase = () => state.phase === "place" || state.phase === "setup" || state.phase === "run";

function handleCanvasClick(event) {
  if (!canBuildPhase()) return;
  const [x, y] = tileFromEvent(event);
  if (!inBounds(x, y)) return;
  if (state.aiming) {
    const res = setAim(state.aiming, x, y);
    state.message = res.msg;
    if (res.ok) state.aiming = null;
    draw(); return;
  }
  if (!state.selected || state.selected === "hand") return;
  if (TOWER_TYPES[state.selected].shell) { state.message = armorTower(x, y).msg; draw(); return; }
  const lamp = state.towers.find(t => t[0] === x && t[1] === y && TOWER_TYPES[t[2]].cone);
  if (lamp && state.selected === lamp[2]) { state.message = cycleLightMode(lamp).msg; draw(); return; }
  const gate = state.towers.find(t => t[0] === x && t[1] === y && TOWER_TYPES[t[2]].bridge);
  if (gate && state.selected === gate[2]) { state.message = toggleGate(gate).msg; draw(); return; }
  const dart = state.towers.find(t => t[0] === x && t[1] === y && TOWER_TYPES[t[2]].shape === "forward");
  if (dart && state.selected === dart[2]) { const r = isBuilt(dart) ? rotateTower(dart) : { msg: "Still under construction." }; state.message = r.msg; draw(); return; }
  const here = state.towers.find(t => t[0] === x && t[1] === y && TOWER_TYPES[t[2]].aim);
  if (here && state.selected === here[2]) {
    state.aiming = here; state.message = "Click a tile in range to aim the net launcher."; draw(); return;
  }
  const [ox, oy] = originFor(state.selected, x, y);
  const result = buildTower(ox, oy, state.selected, state.dir);
  if (result.ok && TOWER_TYPES[state.selected].aim) {
    state.aiming = state.towers[state.towers.length - 1];
    result.msg += " Now click a tile in range to aim it.";
  }
  if (result.msg) state.message = result.msg;
  draw();
}

/* ---- the day ---- */
function runDay() {
  if (state.phase !== "place" && state.phase !== "setup") return;
  if (!state.plan) return;   // the AI is still planning in the background
  // skipping the countdown also fast-forwards construction and healing by the time skipped
  const skipped = Math.max(0, state.countdown);
  if (skipped > 0) { advanceBuilds(skipped); advanceRepairs(skipped); }
  state.phase = "run";
  state.countdown = 0;
  state.rt = withWeather(state.wave, () => startRealtime(state.plan, state.wave));
  FX.hideSummary();
  FX.clearBanners();   // the build-phase banners go away as the poachers set off
  state.message = `Day ${state.wave + 1} is under way. You can keep building while it runs.`;
  draw();
}

function saveBestDay() {
  const key = "wavebreaker-best-" + state.depth;
  let best = 0;
  try { best = Math.max(+localStorage.getItem(key) || 0, state.wave); localStorage.setItem(key, best); } catch (e) { best = state.wave; }
  state.endStats = `You survived ${state.wave} day${state.wave === 1 ? "" : "s"}. Best on ${DIFFICULTY[state.depth].name}: ${best}.`;
}

function runFrame(dt) {
  const rt = state.rt;
  if (!rt) return;
  let left = dt * simSpeed;
  withWeather(state.wave, () => {
    while (left > 1e-6 && !rt.done && state.lives > 0) {
      const s = Math.min(left, RT.DT);
      stepRealtime(rt, s);
      left -= s;
    }
  });
  draw(null, true);

  if (state.lives <= 0) {
    state.rt = null;
    state.phase = "over";
    state.lastPlan = state.plan;
    state.plan = null;
    state.message = "Too many poachers escaped with trophies.";
    saveBestDay();
    draw();
  } else if (rt.done) finishDay(rt);
}

function finishDay(rt) {
  resetSpeed();
  const fin = finishWave(realtimeResult(rt), false);
  state.rt = null;

  const broken = fin.lostTowers.filter(t => TOWER_TYPES[t[2]].wall).length;
  const spent = fin.lostTowers.filter(t => TOWER_TYPES[t[2]].trap).length;
  const sabotaged = fin.lostTowers.length - broken - spent;
  let note = "";
  if (fin.thirsty) note += ` ${fin.thirsty} ran out of water.`;
  if (fin.starved) note += ` ${fin.starved} ran out of rations.`;
  if (spent) note += ` ${spent} trap${spent > 1 ? "s were" : " was"} used up.`;
  if (broken) note += ` ${broken} fence${broken > 1 ? "s were" : " was"} cut through.`;
  if (sabotaged) note += ` Saboteurs destroyed ${sabotaged} patrol${sabotaged > 1 ? "s" : ""}.`;
  if (totalRepairCost()) note += ` Repairs would cost $${totalRepairCost()}.`;
  for (const d of fin.research.done) note += ` Research complete: ${RESEARCH[d.id].name} ${d.level}.`;
  if (fin.research.paused) note += " Research is paused: the Research center was lost.";
  if (fin.nursery) note += ` The nursery restored ${fin.nursery} wildlife.`;
  const summary = `Day ${state.wave}: ${fin.leaked}/${fin.total} poachers escaped` +
                  (fin.lost ? ` (${fin.lost} wildlife lost)` : "") + `. +$${fin.earned + (rt.bounty || 0)}.${note}`;
  FX.summary(fin, rt);
  for (const d of fin.research.done) FX.note("RESEARCH COMPLETE", `${RESEARCH[d.id].name} ${d.level}`, "adapt");
  if (fin.nursery) FX.note("WILDLIFE RECOVERS", `+${fin.nursery} from the nursery`, "weather clear");
  if (fin.adapt > 0) FX.note("THE POACHERS ADAPT", "Two clean days: the AI will plan deeper", "adapt");
  else if (fin.adapt < 0) FX.note("THE AI EASES OFF", "Heavy losses: it will plan less deep", "weather clear");

  // the build window opens at once; the AI plans the next day in the background from what you have right now
  state.phase = "place";
  state.countdown = buildWindow();
  state.message = summary;
  draw();
  lockPlan().then(lock => { if (lock) state.message = `${summary} ${lock}`; });
  FX.dayStart(state.wave);   // day / boss / weather banners as the build phase opens
}

let buildDraw = 0;
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.1, Math.max(0, (now - lastFrame) / 1000));
  lastFrame = now;
  if (loadingBusy || paused || researchOpen()) return;
  if (state.phase === "run") { advanceBuilds(dt * simSpeed); advanceRepairs(dt * simSpeed); runFrame(dt); }
  else if (state.phase === "place" || state.phase === "setup") {
    const sdt = dt * simSpeed;
    advanceBuilds(sdt);
    const healed = advanceRepairs(sdt);
    if ((healed || state.towers.some(t => t[6] > 0)) && (buildDraw += dt) > 0.1) { buildDraw = 0; draw(); }
    state.countdown -= sdt;
    if (state.countdown <= 0) runDay();   // waits (does nothing) while the AI is still planning
    updateCountdownUI();
  }
}
requestAnimationFrame(t => { lastFrame = t; requestAnimationFrame(loop); });

document.querySelectorAll(".difficulty").forEach(btn => {
  btn.onclick = () => startGame(+btn.dataset.depth);
});
canvas.onclick = handleCanvasClick;
$("skipBtn").onclick = runDay;
function cycleSpeed() {
  simSpeed = SPEEDS[(SPEEDS.indexOf(simSpeed) + 1) % SPEEDS.length];
  $("speedBtn").textContent = simSpeed + "\u00d7";
}
$("speedBtn").onclick = cycleSpeed;
let hoverQueued = false;
canvas.onmousemove = event => {
  const [x, y] = tileFromEvent(event);
  const next = inBounds(x, y) ? [x, y] : null;
  if (next && state.hover && next[0] === state.hover[0] && next[1] === state.hover[1]) return;
  state.hover = next;
  if (state.phase !== "run" && !hoverQueued) {
    hoverQueued = true;
    requestAnimationFrame(() => { hoverQueued = false; draw(); });
  }
};
canvas.onmouseleave = () => { state.hover = null; if (state.phase !== "run") draw(); };
document.onkeydown = event => {
  if (researchOpen()) return;
  const def = TOWER_TYPES[state.selected];
  const key = event.key.toLowerCase();
  // pointing at a built tranquilizer or floodlight: R / C turn that one; otherwise they set what you place next
  const over = state.hover && state.towers.find(t => t[0] === state.hover[0] && t[1] === state.hover[1] && (TOWER_TYPES[t[2]].shape === "forward" || TOWER_TYPES[t[2]].cone || TOWER_TYPES[t[2]].bridge));
  if (key === "r" && over && canRotate(over)) { state.message = rotateTower(over).msg; draw(); }
  else if (key === "c" && over && TOWER_TYPES[over[2]].bridge) { state.message = toggleGate(over).msg; draw(); }
  else if (key === "c" && over && TOWER_TYPES[over[2]].cone && isBuilt(over)) { state.message = toggleLightMode(over).msg; draw(); }
  else if (key === "r" && def && (def.shape === "forward" || (def.cone && state.lightCone))) { state.dir = (state.dir + 1) % 4; draw(); }
  else if (key === "c" && def && def.cone) { state.lightCone = !state.lightCone; draw(); }
};
buildShop();
$("menuBtn").onclick = () => setPaused(true);
$("resumeBtn").onclick = () => setPaused(false);

/* Restart and Main menu lose progress, so they need a second click within 2.5 s */
function confirmClick(btn, label, action) {
  btn.onclick = () => {
    if (btn.dataset.armed) { delete btn.dataset.armed; btn.textContent = label; action(); return; }
    btn.dataset.armed = "1";
    btn.textContent = "Click again to confirm";
    setTimeout(() => { delete btn.dataset.armed; btn.textContent = label; }, 2500);
  };
}
confirmClick($("restartBtn"), "Restart", () => { setPaused(false); newGame(); });
confirmClick($("mainMenuBtn"), "Main menu", showHome);
let pmDownOnOverlay = false;
$("pauseMenu").addEventListener("mousedown", e => { pmDownOnOverlay = e.target === $("pauseMenu"); });
$("pauseMenu").addEventListener("click", e => { if (e.target === $("pauseMenu") && pmDownOnOverlay) setPaused(false); });
document.addEventListener("keydown", e => {
  if (state.phase === "home" || researchOpen() || e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase();
  const swallow = () => { e.preventDefault(); if (document.activeElement && document.activeElement.tagName === "BUTTON") document.activeElement.blur(); };
  if (k === "p" || k === "m") setPaused(!paused);
  else if (paused) return;                                   // the rest only work while playing
  else if (k === "b") setShopOpen($("shopDock").classList.contains("closed"));
  else if (k === "enter") { swallow(); runDay(); }           // same as the Start button
  else if (k === "f") $("fsToggle").click();                 // fullscreen
  else if (k === "tab" || k === "x") { swallow(); cycleSpeed(); }
});
$("endMenuBtn").onclick = showHome;
$("againBtn").onclick = newGame;
$("showRoute").onchange = () => draw();