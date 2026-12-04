"use strict";

function showHome() {
  clearTimeout(state.timer);
  document.querySelector(".wrap").classList.remove("big");
  state.phase = "home";
  state.anim = null;
  $("game").hidden = true;
  $("home").hidden = false;
}

function startGame(depth) {
  state.depth = depth;
  document.querySelector(".wrap").classList.add("big");
  $("home").hidden = true;
  $("game").hidden = false;
  newGame();
}

function newGame() {
  clearTimeout(state.timer);
  newMatch(state.depth);
  state.message = `You have $${state.gold} in conservation funding: pick a patrol above and click the map to build. ` +
                  "The green box is where the poachers are dropped off (later incursions start within about 15 x 15 tiles of it). " +
                  "They must reach any edge road, and need waterholes and supply caches on the way. You cannot build near either. " +
                  "Press Start when ready; you can keep building after their route locks.";
  draw();
}

function weatherNote(wave) {
  const f = state.weather[Math.min(wave, MAX_WAVES - 1)];
  return f.type === "clear" ? "" : ` Weather: ${WEATHER[f.type].name}. ${WEATHER[f.type].note}`;
}

function startWave() {
  if (state.phase !== "idle" || state.wave >= MAX_WAVES || state.lives <= 0) return;

  const alphaBeta = $("alphaBeta").checked;
  const result = planWave(alphaBeta);
  let comparison = "";
  if (state.depth <= 2) {
    const other = decide(state.towers, state.depth, !alphaBeta, state.wave);
    comparison = ` (${alphaBeta ? "without" : "with"} alpha-beta: ${other.nodes})`;
  }

  const squads = state.plan.routes.length;
  state.phase = "place";
  state.message = `Wave ${state.wave + 1}: ${waveSummary(state.wave)}` +
                  (squads > 1 ? `, split into ${squads} squads` : "") + "." + weatherNote(state.wave) +
                  ` The AI locked ${squads > 1 ? "hidden routes" : "a hidden route"}: ${result.nodes} nodes in ${result.ms.toFixed(0)} ms${comparison}. ` +
                  "Guess where they will walk and deploy patrols.";
  draw();
}

function tileFromEvent(event) {
  const box = canvas.getBoundingClientRect();
  return [Math.floor((event.clientX - box.left) / box.width * GRID), Math.floor((event.clientY - box.top) / box.height * GRID)];
}

function handleCanvasClick(event) {
  if (state.phase !== "place" && state.phase !== "setup") return;
  if (!state.selected || state.selected === "hand") return;
  const [x, y] = tileFromEvent(event);
  if (!inBounds(x, y)) return;
  const result = state.selected === "sell" ? sellTower(x, y) : buildTower(x, y, state.selected, state.dir);
  if (result.msg) state.message = result.msg;
  draw();
}

function startFirstWave() {
  if (state.phase !== "setup") return;
  state.phase = "idle";
  clearTimeout(state.timer);
  startWave();
}

function runWave() {
  state.phase = "run";
  const sim = runSim(true);
  state.anim = { t0: performance.now(), sim, ticks: sim.trace[0].length, done: [] };
  requestAnimationFrame(step);
}

function step(now) {
  const anim = state.anim;
  if (!anim || state.phase !== "run") return;

  const sim = anim.sim;
  const pos = (now - anim.t0) / MS_PER_TILE, tick = Math.floor(pos);
  anim.pos = pos;

  sim.units.forEach((u, i) => {
    if (!anim.done[i] && sim.exit[i] >= 0 && tick >= sim.exit[i]) {
      anim.done[i] = true;
      state.lives -= u.tr.leak;
    }
  });
  draw(pos);

  if (state.lives <= 0) {
    state.anim = null;
    state.phase = "over";
    state.lastPlan = state.plan;
    state.plan = null;
    state.message = "Too many poachers escaped with trophies.";
    draw();
    return;
  }
  if (tick < anim.ticks + 2) {
    requestAnimationFrame(step);
    return;
  }

  const fin = finishWave(sim, false);
  state.anim = null;
  state.phase = "idle";

  const broken = fin.lostTowers.filter(t => TOWER_TYPES[t[2]].wall).length;
  const sabotaged = fin.lostTowers.length - broken;
  let note = "";
  if (fin.thirsty) note += ` ${fin.thirsty} ran out of water.`;
  if (fin.starved) note += ` ${fin.starved} ran out of rations.`;
  if (broken) note += ` ${broken} fence${broken > 1 ? "s were" : " was"} cut through.`;
  if (sabotaged) note += ` Saboteurs destroyed ${sabotaged} patrol${sabotaged > 1 ? "s" : ""}.`;
  if (totalRepairCost()) note += ` Repairs would cost $${totalRepairCost()}.`;
  state.message = `Wave ${state.wave}: ${fin.leaked}/${ENEMIES_PER_WAVE} poachers escaped` +
                  (fin.lost ? ` (${fin.lost} wildlife lost)` : "") + `. +$${fin.earned}.${note}` +
                  (state.wave >= MAX_WAVES ? "" : " The next wave is coming…");
  draw();
  if (state.wave < MAX_WAVES) state.timer = setTimeout(startWave, 1500);
}

document.querySelectorAll(".difficulty").forEach(btn => {
  btn.onclick = () => startGame(+btn.dataset.depth);
});
canvas.onclick = handleCanvasClick;
$("skipBtn").onclick = () => { if (state.phase === "setup") startFirstWave(); else if (state.phase === "place") runWave(); };
let hoverQueued = false;
canvas.onmousemove = event => {
  const [x, y] = tileFromEvent(event);
  const next = inBounds(x, y) ? [x, y] : null;
  if (next && state.hover && next[0] === state.hover[0] && next[1] === state.hover[1]) return;
  state.hover = next;
  if ((state.phase === "place" || state.phase === "setup") && !hoverQueued) {
    hoverQueued = true;
    requestAnimationFrame(() => { hoverQueued = false; draw(); });
  }
};
canvas.onmouseleave = () => { state.hover = null; if (state.phase === "place" || state.phase === "setup") draw(); };
document.onkeydown = event => {
  const def = TOWER_TYPES[state.selected];
  if (event.key.toLowerCase() === "r" && def && def.shape === "forward") { state.dir = (state.dir + 1) % 4; draw(); }
};
buildShop();
$("menuBtn").onclick = showHome;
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