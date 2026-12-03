"use strict";

/* ===== Screens ===== */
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
  generateTerrain();
  Object.assign(state, {
    towers: [], wave: 0, lives: MAX_LIVES, gold: START_GOLD, selected: "post", dir: 0, hover: null,
    route: null, routeInfo: null, lastRoute: null, candidates: [], anim: null, phase: "setup",
    message: "You have " + START_GOLD + " gold: pick a tower above and click the map to build, and take your time. The green box is where the poachers spawn " +
             "(later waves spawn somewhere within about 15 x 15 tiles of it). They must reach any edge and need water and food on the way. " +
             "Walls slow them down: they have to break through. Press Start when ready; you can keep building after the route locks."
  });
  draw();
}

/* ===== One wave: the AI locks a route, the player places a tower, the wave walks ===== */
function startWave() {
  if (state.phase !== "idle" || state.wave >= MAX_WAVES || state.lives <= 0) return;

  const alphaBeta = $("alphaBeta").checked;
  const result = decide(state.towers, state.depth, alphaBeta, state.wave);
  let comparison = "";
  if (state.depth <= 2) {                                    // also search the other way, to compare node counts
    const other = decide(state.towers, state.depth, !alphaBeta, state.wave);
    comparison = ` (${alphaBeta ? "without" : "with"} alpha-beta: ${other.nodes})`;
  }

  state.route = result.route.path;
  state.routeInfo = result.route;
  state.candidates = routes(state.towers, spawnTile(state.wave)).map(r => r.path);
  state.phase = "place";
  state.message = `The AI locked a hidden route from the green box: ${result.nodes} nodes searched in ${result.ms.toFixed(0)} ms${comparison}. ` +
                  "Guess where it will walk and place a tower.";
  draw();
}

function tileFromEvent(event) {
  const box = canvas.getBoundingClientRect();
  return [Math.floor((event.clientX - box.left) / box.width * GRID), Math.floor((event.clientY - box.top) / box.height * GRID)];
}

function handleCanvasClick(event) {
  if (state.phase !== "place" && state.phase !== "setup") return;

  const [x, y] = tileFromEvent(event);
  if (!inBounds(x, y)) return;

  if (inNoBuildZone(x, y)) {
    state.message = "You cannot build next to the spawn region. Place towers farther out.";
    draw();
    return;
  }
  const def = TOWER_TYPES[state.selected];
  const taken = state.towers.some(t => t[0] === x && t[1] === y);
  if (!canBuild(x, y, state.wave, !!def.wall) || taken) return;   // mountains, rivers, water and food are never buildable; bridges only take walls

  if (def.max && ownedCount(state.towers, state.selected) >= def.max) {
    state.message = `You can only have ${def.max} ${def.name}s.`;
    draw();
    return;
  }
  if (state.gold < def.cost) {
    state.message = `${def.name} costs ${def.cost} gold, you have ${state.gold}.`;
    draw();
    return;
  }
  state.gold -= def.cost;
  state.towers.push(def.wall ? [x, y, state.selected, 0, def.hp] : [x, y, state.selected, def.shape === "forward" ? state.dir : 0]);
  state.message = `${def.name} built. Gold left: ${state.gold}.`;
  draw();
}

function startFirstWave() {
  if (state.phase !== "setup") return;
  state.phase = "idle";
  clearTimeout(state.timer);
  startWave();                                               // no timer: the wave only runs when you press Run wave
}

function runWave() {
  state.phase = "run";
  const sim = simulateWave(state.route, state.towers, state.wave, true);
  state.anim = {
    t0: performance.now(),
    sim,                                                     // who dies where, who leaves when, how walls hold
    ticks: sim.trace[0].length,
    done: [],
    leaked: 0
  };
  requestAnimationFrame(step);
}

/* Hard mode: the shooting tower that covered the leaked route the most is destroyed */
function destroyBestTower(route) {
  let bestIndex = -1, bestCount = -1;
  state.towers.forEach((tower, i) => {
    if (TOWER_TYPES[tower[2]].wall) return;
    const count = route.filter(tile => inTowerRange(tileX(tile), tileY(tile), tower)).length;
    if (count > bestCount) { bestCount = count; bestIndex = i; }
  });
  if (bestIndex >= 0) state.towers.splice(bestIndex, 1);
}

function step(now) {
  const anim = state.anim;
  if (!anim || state.phase !== "run") return;

  const route = state.route, sim = anim.sim;
  const pos = (now - anim.t0) / MS_PER_TILE, tick = Math.floor(pos);

  // an enemy that reaches the border alive costs one life (sim.exit stays -1 for one that died of thirst or hunger)
  for (let i = 0; i < ENEMIES_PER_WAVE; i++) {
    if (!anim.done[i] && sim.exit[i] >= 0 && tick >= sim.exit[i]) {
      anim.done[i] = true;
      state.lives--; anim.leaked++;
    }
  }
  draw(pos);

  if (state.lives <= 0) {
    state.anim = null;
    state.phase = "over";
    state.lastRoute = route;
    state.route = null;
    state.message = "Too many poachers reached the border.";
    draw();
    return;
  }
  if (tick < anim.ticks + 2) {
    requestAnimationFrame(step);
    return;
  }

  // wave finished
  const leaked = anim.leaked;
  const stopped = sim.cause.filter(c => c === "tower").length;          // only your towers earn gold
  const thirsty = sim.cause.filter(c => c === "thirst").length, starved = sim.cause.filter(c => c === "hunger").length;
  const earned = WAVE_INCOME + stopped * KILL_GOLD;
  state.gold += earned;
  state.wave++;
  state.anim = null;
  state.phase = "idle";
  state.lastRoute = route;
  state.route = null;

  // walls keep the damage they took; broken ones are gone
  for (const w of sim.walls) {
    const wall = state.towers.find(t => TOWER_TYPES[t[2]].wall && tileId(t[0], t[1]) === w.tile);
    if (wall) wall[4] = w.hp;
  }
  const before = state.towers.length;
  state.towers = state.towers.filter(t => !TOWER_TYPES[t[2]].wall || t[4] > 0);
  const broken = before - state.towers.length;

  let note = "";
  if (thirsty) note += ` ${thirsty} ran out of water.`;
  if (starved) note += ` ${starved} ran out of food.`;
  if (broken) note += ` ${broken} wall${broken > 1 ? "s were" : " was"} broken.`;
  if (state.depth === 3 && leaked >= 2 && state.towers.filter(t => !TOWER_TYPES[t[2]].wall).length > 2) {
    destroyBestTower(route);
    note += " An enemy destroyed your best tower!";
  }
  state.routeInfo = null;
  state.message = `Wave ${state.wave}: ${leaked}/${ENEMIES_PER_WAVE} poachers got through. +${earned} gold.${note}` +
                  (state.wave >= MAX_WAVES ? "" : " The next wave is coming…");
  draw();
  if (state.wave < MAX_WAVES) state.timer = setTimeout(startWave, 1500);
}

/* ===== Buttons ===== */
document.querySelectorAll(".difficulty").forEach(btn => {
  btn.onclick = () => startGame(+btn.dataset.depth);
});
canvas.onclick = handleCanvasClick;
$("skipBtn").onclick = () => { if (state.phase === "setup") startFirstWave(); else if (state.phase === "place") runWave(); };
let hoverQueued = false;
canvas.onmousemove = event => {
  const [x, y] = tileFromEvent(event);
  const next = inBounds(x, y) ? [x, y] : null;
  if (next && state.hover && next[0] === state.hover[0] && next[1] === state.hover[1]) return;   // same tile: nothing to do
  state.hover = next;
  if ((state.phase === "place" || state.phase === "setup") && !hoverQueued) {
    hoverQueued = true;
    requestAnimationFrame(() => { hoverQueued = false; draw(); });
  }
};
canvas.onmouseleave = () => { state.hover = null; if (state.phase === "place" || state.phase === "setup") draw(); };
document.onkeydown = event => {
  if (event.key.toLowerCase() === "r" && TOWER_TYPES[state.selected].shape === "forward") { state.dir = (state.dir + 1) % 4; draw(); }
};
buildShop();
$("menuBtn").onclick = showHome;
$("endMenuBtn").onclick = showHome;
$("againBtn").onclick = newGame;
$("showRoute").onchange = () => draw();
$("psoBtn").onclick = () => {
  $("psoText").textContent = "PSO is running…";
  setTimeout(() => {
    generateTerrain();                       // PSO tests its weights on a fresh map
    const fitness = runPSO();
    $("psoText").textContent = `weights [${state.weights}], avg survivors ${fitness.toFixed(2)}/10`;
  }, 30);
};