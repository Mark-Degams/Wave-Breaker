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
    towers: [], wave: 0, lives: MAX_LIVES, setupLeft: START_TOWERS,
    route: null, routeInfo: null, lastRoute: null, candidates: [], anim: null, phase: "setup",
    message: "Click 3 tiles to place your starting towers. The green box is where the first poachers spawn. " +
             "They must reach any edge of the map, but they need water (blue) and food (orange) on the way. Mountains block everyone."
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

function handleCanvasClick(event) {
  if (state.phase !== "place" && state.phase !== "setup") return;

  const box = canvas.getBoundingClientRect();
  const x = Math.floor((event.clientX - box.left) / box.width * GRID);
  const y = Math.floor((event.clientY - box.top) / box.height * GRID);
  if (!inBounds(x, y)) return;

  if (inNoBuildZone(x, y)) {
    state.message = "You cannot build next to the spawn region. Place towers farther out.";
    draw();
    return;
  }
  const taken = state.towers.some(t => t[0] === x && t[1] === y);
  if (!canBuild(x, y) || taken) return;                      // mountains, water and food tiles are not buildable

  state.towers.push([x, y]);

  if (state.phase === "setup") {
    state.setupLeft--;
    if (state.setupLeft === 0) {
      state.phase = "idle";
      state.message = "Starting the first wave…";
      clearTimeout(state.timer);
      state.timer = setTimeout(startWave, 600);
    } else {
      state.message = "Place " + state.setupLeft + " more tower(s).";
    }
    draw();
    return;
  }
  runWave();
}

function runWave() {
  state.phase = "run";
  state.anim = {
    t0: performance.now(),
    cum: damageAlong(state.route, state.towers),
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
      if (info.death < 0 && enemyHealth(i, state.wave) > anim.cum[last]) { state.lives--; anim.leaked++; }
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
  state.wave++;
  state.anim = null;
  state.phase = "idle";
  state.lastRoute = route;
  state.route = null;

  let note = "";
  if (info.death >= 0) note = ` The whole wave ran out of ${info.cause === "thirst" ? "water" : "food"} and died.`;
  if (state.depth === 3 && leaked >= 2 && state.towers.length > 3) {
    destroyBestTower(route);
    note += " An enemy destroyed your best tower!";
  }
  state.routeInfo = null;
  state.message = `Wave ${state.wave}: ${leaked}/${ENEMIES_PER_WAVE} poachers got through.${note}` +
                  (state.wave >= MAX_WAVES ? "" : " The next wave is coming…");
  draw();
  if (state.wave < MAX_WAVES) state.timer = setTimeout(startWave, 1500);
}

/* ===== Buttons ===== */
document.querySelectorAll(".difficulty").forEach(btn => {
  btn.onclick = () => startGame(+btn.dataset.depth);
});
canvas.onclick = handleCanvasClick;
$("skipBtn").onclick = () => { if (state.phase === "place") runWave(); };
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