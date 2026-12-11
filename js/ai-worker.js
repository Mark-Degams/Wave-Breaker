"use strict";

/* AI WORKER: the entry point that runs inside a Web Worker, right after config.js, map.js and ai.js (see js/planner.js).
   There is no DOM here. It receives a snapshot of the game, plans within the time budget and sends the plan back. */

/* must stay identical to codeSig() in planner.js */
function codeSig(names) {
  let h = 5381;
  for (const n of names) {
    let v;
    try { v = (0, eval)(n); } catch (e) { v = undefined; }
    const s = n + "=" + (typeof v === "function" ? v.toString().replace(/\s+/g, " ") : JSON.stringify(v));
    for (let i = 0; i < s.length; i++) h = (Math.imul(h, 33) ^ s.charCodeAt(i)) >>> 0;
  }
  return h;
}

self.onmessage = e => {
  const m = e.data;
  try {
    if (m.type === "init") {
      self.postMessage({ type: "ready", sig: codeSig(m.names) });
    } else if (m.type === "plan") {
      unitCache.clear();
      heatMemo = { version: -1, weight: -1, array: null };
      Object.assign(state, m.snap);
      if (GRID !== DIFFICULTY[state.depth].grid) {
        setDifficultyGrid(state.depth);
        refreshPathGrid();
      }
      resetWet();
      const progress = r => self.postMessage({ type: "progress", id: m.id, plan: r.plan, nodes: r.nodes, ms: r.ms, reached: r.reached });
      const r = runPlan(state.towers, m.depth || state.depth, m.alphaBeta, state.wave, state.gold, m.budgetMs, m.compare, progress);
      self.postMessage({ type: "plan", id: m.id, plan: r.plan, candidates: r.candidates, nodes: r.nodes, ms: r.ms, reached: r.reached, other: r.other });
    }
  } catch (err) {
    self.postMessage({ type: "error", id: m.id, message: String((err && err.stack) || err) });
  }
};