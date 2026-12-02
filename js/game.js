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
    message: "You have " + START_GOLD + " gold: pick a tower type above and click the map to build. The green box is where the first poachers spawn " +
             "(later waves spawn next to it). They must reach any edge, and they need water and food on the way. Press Start when ready."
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
  const taken = state.towers.some(t => t[0] === x && t[1] === y);
  if (!canBuild(x, y) || taken) return;                      // mountains, rivers, bridges, water and food are not buildable

  const def = TOWER_TYPES[state.selected];
  if (state.gold < def.cost) {
    state.message = `${def.name} costs ${def.cost} gold, you have ${state.gold}.`;
    draw();
    return;
  }
  state.gold -= def.cost;
  state.towers.push([x, y, state.selected, def.shape === "forward" ? state.dir : 0]);
  state.message = `${def.name} built. Gold left: ${state.gold}.`;
  draw();
}

function startFirstWave() {
  if (state.phase !== "setup") return;
  state.phase = "idle";
  state.message = "Starting the first wave…";
  clearTimeout(state.timer);
  state.timer = setTimeout(startWave, 300);
  draw();
}

function runWave() {
  state.phase = "run";
  state.anim = {
    t0: performance.now(),
    deaths: simulateWave(state.route, state.towers, state.wave),   // path index where each enemy dies (-1 = never)
    done: [],
    leaked: 0
  };
  requestAnimationFrame(step);
}

/* Hard mode: the tower that covered the leaked route the most is destroyed */
function destroyBestTower(route) {
  let bestIndex = 0, bestCount = -1;
  state.towers.forEach((tower, i) => {
    const count = route.filter(tile => inTowerRange(tileX(tile), tileY(tile), tower)).length;
    if (count > bestCount) { bestCount = count; bestIndex = i; }
  });
  state.towers.splice(bestIndex, 1);
}

function step(now) {
  const anim = state.anim;
  if (!anim || state.phase !== "run") return;

  const route = state.route, info = state.routeInfo;
  const pos = (now - anim.t0) / MS_PER_TILE;
  const last = route.length - 1;

  // an enemy that reaches the border alive costs one life (none do if the wave dies of thirst or hunger)
  for (let i = 0; i < ENEMIES_PER_WAVE; i++) {
    if (!anim.done[i] && pos - i * ENEMY_GAP >= last) {
      anim.done[i] = true;
      if (info.death < 0 && anim.deaths[i] < 0) { state.lives--; anim.leaked++; }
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
  if (pos < route.length + ENEMIES_PER_WAVE * ENEMY_GAP + 2) {
    requestAnimationFrame(step);
    return;
  }

  // wave finished
  const leaked = anim.leaked;
  const stopped = anim.deaths.filter(d => d >= 0 && (info.death < 0 || d < info.death)).length;
  const earned = WAVE_INCOME + stopped * KILL_GOLD;
  state.gold += earned;
  state.wave++;
  state.anim = null;
  state.phase = "idle";
  state.lastRoute = route;
  state.route = null;

  let note = "";
  if (info.death >= 0) note = ` The whole wave ran out of ${info.cause === "thirst" ? "water" : "food"} and died.`;
  if (state.depth === 3 && leaked >= 2 && state.towers.length > 2) {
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
canvas.onmousemove = event => {
  const [x, y] = tileFromEvent(event);
  state.hover = inBounds(x, y) ? [x, y] : null;
  if (state.phase === "place" || state.phase === "setup") draw();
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