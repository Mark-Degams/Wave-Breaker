const G = require("../js/lib").load();
let fails = 0; const check = (ok, m) => { if (!ok) { fails++; console.log("FAIL", m); } };
G.newMatch(2);
const S = G.state;
console.log("map ok; weather:", S.weather.map(w => w.type).join(","));
console.log("waves units:", [0, 1, 2, 3, 4, 6, 9].map(w => w + ":" + G.waveSummary(w)).join(" | "));

// play a match with a simple buyer
for (let depth = 1; depth <= 3; depth++) {
  G.newMatch(depth);
  S.phase = "place";
  const t0 = performance.now();
  while (S.wave < 10 && S.lives > 0) {
    const w = S.wave, r = G.planWave(true);
    check(r.plan && r.plan.routes.length === G.squadCount(w), "plan squads wave " + w);
    // buy blind: top spots on the zero-tower routes
    const guess = G.withWeather(w, () => G.routes([], G.spawnTile(w), 3, [0]));
    const paths = guess.map(g => g.path);
    G.withWeather(w, () => {
      for (const type of ["post", "cannon", "post", "wall", "sniper", "watch"]) {
        const spots = G.rankSpots(S.towers, paths, w, 2)[type];
        if (spots[0]) G.buildTower(spots[0].tower[0], spots[0].tower[1], type, spots[0].tower[3]);
      }
    });
    const sim = G.runSim(true);
    const fin = G.finishWave(sim, true);
    console.log(`  d${depth} wave ${w + 1} [${G.WX.type}] squads=${G.squadCount(w)} leaked=${fin.leaked} lost=${fin.lost} stopped=${fin.stopped} thirst=${fin.thirsty} hunger=${fin.starved} towersLost=${fin.lostTowers.length} lives=${S.lives} gold=${S.gold}`);
  }
  console.log(`depth ${depth}: wave ${S.wave}, lives ${S.lives}, ${(performance.now() - t0).toFixed(0)} ms`);
}

// independent path == interleaved path (no walls/snipers/saboteurs in play)
G.newMatch(2);
let compared = 0;
for (let k = 0; k < 400; k++) {
  const w = G.randInt(10), sp = G.spawnTile(w);
  const rs = G.withWeather(w, () => G.routes([], sp, 4));
  const squads = G.squadCount(w);
  const plan = { routes: rs.slice(0, squads).length === squads ? rs.slice(0, squads) : [rs[0], rs[0], rs[0]].slice(0, squads) };
  const towers = [];
  for (let j = 0, n = G.randInt(6); j < n; j++) {
    const t = rs[0].path[G.randInt(rs[0].path.length)];
    towers.push(G.makeTower(G.tileX(t) + G.randInt(3) - 1, G.tileY(t) + G.randInt(3) - 1, ["post", "watch", "cannon"][G.randInt(3)], G.randInt(4)));
  }
  G.withWeather(w, () => {
    const a = G.simulateWave(plan, towers, w, false), b = G.simulateWave(plan, towers, w, true);
    check(JSON.stringify([a.dead, a.exit, a.cause]) === JSON.stringify([b.dead, b.exit, b.cause]), "independent != interleaved wave " + w);
    compared++;
  });
}
console.log("independent vs interleaved:", compared, "compared");

// alpha-beta == plain minimax
let ab = 0;
for (let depth = 1; depth <= 2; depth++) for (let wave = 0; wave < 8; wave += 3) {
  G.state.depth = depth; G.state.wave = wave;
  const towers = [G.makeTower(20, 20, "post", 0), G.makeTower(25, 18, "cannon", 1)];
  const a = G.decide(towers, depth, true, wave, 90), b = G.decide(towers, depth, false, wave, 90);
  check(Math.abs(a.value - b.value) < 1e-9, `alpha-beta value ${a.value} vs plain ${b.value} depth ${depth} wave ${wave}`);
  ab++;
}
console.log("alpha-beta vs plain:", ab, "positions");
console.log(fails ? fails + " FAILURES" : "ALL PASSED");
