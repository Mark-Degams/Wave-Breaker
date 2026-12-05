"use strict";

let lastFrame = 0, simSpeed = 1;
const SPEEDS = [1, 2, 4];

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
  const f = state.weather[Math.min(wave, MAX_WAVES - 1)];
  return f.type === "clear" ? "" : ` Weather: ${WEATHER[f.type].name}. ${WEATHER[f.type].note}`;
}

/* the AI plans, then locks its hidden route. It never sees what you build afterwards. */
function lockPlan() {
  const alphaBeta = $("alphaBeta").checked;
  const result = planWave(alphaBeta);
  let comparison = "";
  if (state.depth <= 2) {
    const other = decide(state.towers, state.depth, !alphaBeta, state.wave);
    comparison = ` (${alphaBeta ? "without" : "with"} alpha-beta: ${other.nodes})`;
  }
  const squads = state.plan.routes.length;
  return `Day ${state.wave + 1}: ${waveSummary(state.wave)}` + (squads > 1 ? `, split into ${squads} squads` : "") + "." +
         weatherNote(state.wave) +
         ` The AI locked ${squads > 1 ? "hidden routes" : "a hidden route"}: ${result.nodes} nodes in ${result.ms.toFixed(0)} ms${comparison}.`;
}

function newGame() {
  let lock = "";
  runLoading([
    ["Generating the reserve...", 0.3, () => newMatch(state.depth)],
    ["The poachers are plotting...", 0.75, () => { lock = lockPlan(); }],
    ["Deploying rangers...", 1, () => finishNewGame(lock)]
  ]);
}

function finishNewGame(lock) {
  setShopOpen(true);
  state.countdown = SETUP_SECONDS;
  state.message = `You have $${state.gold}. Day 1 starts in ${SETUP_SECONDS} s, or press Start. ` +
                  "The green box is where poachers are dropped off. They must reach any edge and need waterholes and caches on the way. " +
                  "You cannot build on the 3x3 around either. " + lock;
  draw();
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
  if (state.aiming) {                                   // second click: choose where the net lands
    const res = setAim(state.aiming, x, y);
    state.message = res.msg;
    if (res.ok) state.aiming = null;
    draw(); return;
  }
  if (!state.selected || state.selected === "hand") return;
  const here = state.towers.find(t => t[0] === x && t[1] === y && TOWER_TYPES[t[2]].aim);
  if (here && state.selected === here[2]) {             // click an existing launcher with its card selected = re-aim
    state.aiming = here; state.message = "Click a tile in range to aim the net launcher."; draw(); return;
  }
  const result = buildTower(x, y, state.selected, state.dir);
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
  // skipping the countdown also fast-forwards construction and healing by the time skipped
  const skipped = Math.max(0, state.countdown);
  if (skipped > 0) { advanceBuilds(skipped); advanceHeals(skipped); }
  state.phase = "run";
  state.countdown = 0;
  state.rt = withWeather(state.wave, () => startRealtime(state.plan, state.wave));
  state.message = `Day ${state.wave + 1} is under way. You can keep building while it runs.`;
  draw();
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
  draw();

  if (state.lives <= 0) {
    state.rt = null;
    state.phase = "over";
    state.lastPlan = state.plan;
    state.plan = null;
    state.message = "Too many poachers escaped with trophies.";
    draw();
  } else if (rt.done) finishDay(rt);
}

function finishDay(rt) {
  const fin = finishWave(realtimeResult(rt), false);
  state.rt = null;

  const broken = fin.lostTowers.filter(t => TOWER_TYPES[t[2]].wall).length;
  const sabotaged = fin.lostTowers.length - broken;
  let note = "";
  if (fin.thirsty) note += ` ${fin.thirsty} ran out of water.`;
  if (fin.starved) note += ` ${fin.starved} ran out of rations.`;
  if (broken) note += ` ${broken} fence${broken > 1 ? "s were" : " was"} cut through.`;
  if (sabotaged) note += ` Saboteurs destroyed ${sabotaged} patrol${sabotaged > 1 ? "s" : ""}.`;
  if (totalRepairCost()) note += ` Repairs would cost $${totalRepairCost()}.`;
  const summary = `Day ${state.wave}: ${fin.leaked}/${ENEMIES_PER_WAVE} poachers escaped` +
                  (fin.lost ? ` (${fin.lost} wildlife lost)` : "") + `. +$${fin.earned}.${note}`;

  if (state.wave >= MAX_WAVES) {
    state.phase = "idle";
    state.message = summary;
    draw();
    return;
  }
  // the 30 s build window starts now, with the next day's route already locked
  const lock = lockPlan();
  state.phase = "place";
  state.countdown = BUILD_SECONDS;
  state.message = `${summary} ${lock}`;
  draw();
}

let buildDraw = 0;
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.1, Math.max(0, (now - lastFrame) / 1000));
  lastFrame = now;
  if (loadingBusy || paused) return;
  if (state.phase === "run") { advanceBuilds(dt * simSpeed); advanceHeals(dt * simSpeed); runFrame(dt); }
  else if (state.phase === "place" || state.phase === "setup") {
    const sdt = dt * simSpeed;
    advanceBuilds(sdt);
    const healed = advanceHeals(sdt);
    if ((healed || state.towers.some(t => t[6] > 0)) && (buildDraw += dt) > 0.1) { buildDraw = 0; draw(); }   // keeps construction and healing visible
    state.countdown -= sdt;
    if (state.countdown <= 0) runDay();
    else updateCountdownUI();
  }
}
requestAnimationFrame(t => { lastFrame = t; requestAnimationFrame(loop); });

document.querySelectorAll(".difficulty").forEach(btn => {
  btn.onclick = () => startGame(+btn.dataset.depth);
});
canvas.onclick = handleCanvasClick;
$("skipBtn").onclick = runDay;
$("speedBtn").onclick = () => {
  simSpeed = SPEEDS[(SPEEDS.indexOf(simSpeed) + 1) % SPEEDS.length];
  $("speedBtn").textContent = simSpeed + "\u00d7";
};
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
  const def = TOWER_TYPES[state.selected];
  if (event.key.toLowerCase() === "r" && def && def.shape === "forward") { state.dir = (state.dir + 1) % 4; draw(); }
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
$("pauseMenu").addEventListener("click", e => { if (e.target === $("pauseMenu")) setPaused(false); });
document.addEventListener("keydown", e => {
  if (state.phase === "home" || e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
  if (e.key === "Escape" && state.aiming) { state.aiming = null; draw(); return; }
  if (e.key === "Escape" && paused) setPaused(false);
  else if (e.key.toLowerCase() === "p") setPaused(!paused);
  else if (e.key.toLowerCase() === "b" && !paused) setShopOpen($("shopDock").classList.contains("closed"));
});
$("endMenuBtn").onclick = showHome;
$("againBtn").onclick = newGame;
$("showRoute").onchange = () => draw();

$("psoBtn").onclick = async () => {
  const depth = $("psoLevel") ? +$("psoLevel").value : 2;
  $("psoBtn").disabled = true;
  $("psoText").textContent = "PSO is running…";
  const result = await runPSO({
    depth, particles: 4, rounds: 2, games: 1,
    onProgress: (done, total) => { $("psoText").textContent = `PSO ${done}/${total}…`; }
  });
  $("psoText").textContent = `${DIFFICULTY[depth].name}: bots win ${(result.rate * 100).toFixed(0)}% (target ${WIN_TARGET[depth] * 100}%)`;
  $("psoBtn").disabled = false;
};