const G = require("./lib").load();
let fails = 0; const check = (ok, m) => { if (!ok && fails++ < 12) console.log("FAIL", m); };
const wx = {}, squads = { n: 0, shared: 0, same: 0, costRatio: [] }, drain = { runner: [], porter: [] };
for (let m = 0; m < 12; m++) {
  G.newMatch(3);
  for (let w = 0; w < 10; w++) {
    G.withWeather(w, () => {
      const type = G.WX.type; wx[type] = (wx[type] || 0) + 1;
      const sp = G.spawnTile(w), base = G.routes([], sp), n = G.squadCount(w);
      check(base.length > 0, `no routes wave ${w} ${type}`);
      const plan = G.derivePlan([], sp, base[0], base, n, true);
      check(plan.routes.length === n, "plan squads");
      // planner feasibility == simulation: nobody walking a planned route with no towers runs dry
      const sim = G.simulateWave(plan, [], w, false);
      const dry = sim.cause.filter(c => c === "thirst" || c === "hunger").length;
      check(dry === 0, `planned route starves ${dry} units: wave ${w} weather ${type} squads ${n}`);
      if (n > 1) {
        const minCost = Math.min(...base.map(r => G.pathCost(r.path)));
        plan.routes.forEach((r, i) => {
          if (i === 0 || r.path.join() === plan.routes[0].path.join()) return;
          squads.costRatio.push(G.pathCost(r.path) / minCost);
          check(G.pathCost(r.path) <= 1.3 * minCost + 1e-9, "follow-up squad cost over 130%");
        });
        squads.n++;
        const a = new Set(plan.routes[0].path.slice(G.SHARED_START)), b = plan.routes[1].path.slice(G.SHARED_START);
        const shared = b.filter(t => a.has(t)).length / b.length;
        squads.shared += shared; if (shared === 1) squads.same++;
      }
    });
  }
}
console.log("weather seen in forecasts:", JSON.stringify(wx));
console.log(`squad plans: ${squads.n}, mean shared tiles between squad 1 and 2: ${(100 * squads.shared / squads.n).toFixed(0)}%, identical routes: ${squads.same}, max cost ratio ${Math.max(...squads.costRatio).toFixed(2)}`);

// per-unit drain: runner pays half per tile walked, porter the same per tile although it needs twice the ticks
G.newMatch(3);
const w = 5, sp = G.spawnTile(w);
G.withWeather(w, () => {
  const r = G.routes([], sp, 1)[0];
  const sim = G.simulateWave({ routes: [r, r, r] }, [], w, true);
  sim.units.forEach((u, i) => {
    if (u.trait !== "runner" && u.trait !== "hunter" && u.trait !== "porter") return;
    const th = sim.th[i], tr = sim.trace[i];
    const first = tr.findIndex(p => p === 0), at = tr.findIndex(p => p >= 6);
    if (first < 0 || at < 0) return;
    (drain[u.trait] = drain[u.trait] || []).push(+((th[first] - th[at]) / tr[at]).toFixed(2));
  });
});
console.log("thirst spent per tile walked:", JSON.stringify(drain));
for (const [trait, want] of [["hunter", 1], ["runner", 0.5], ["porter", 1]]) {
  const got = drain[trait] || [];
  check(got.length > 0 && got.every(v => Math.abs(v - want) < 0.25), `${trait} drain per tile ${got} expected about ${want}`);
}
console.log(fails ? fails + " FAILURES" : "ALL PASSED");
