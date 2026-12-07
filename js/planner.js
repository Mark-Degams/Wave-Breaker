"use strict";

/* PLANNER: runs the AI's route planning (minimax in ai.js) in a Web Worker, so the game keeps drawing at full speed
   while the poachers "plot". The worker gets a snapshot of the game taken the moment the build window opens, which is
   exactly what the AI is allowed to see; whatever you build afterwards stays hidden from it.

   Time limit: PLAN_BUDGET_MS (the 30 s build window). The AI searches depth 1, 2, 3... and keeps the deepest result that
   finished in time, so a plan is always ready when the budget runs out.

   Where the worker's code comes from:
   - served over http(s): fetched from js/*.js, always current;
   - opened by double-click (file://): browsers cannot read other files, so it comes from js/ai-worker-bundle.js, which
     `node build-ai-worker.js` writes. If that bundle is missing or out of date, planning falls back to the main thread
     (the old behaviour: it works, but the game freezes while it thinks). */
const Planner = (() => {
  const SKIP = ["state", "$", "WX"];            // names whose values change while playing
  let epoch = 0, jobId = 0, job = null;
  let worker = null, ready = null, loaded = null;
  let mode = "starting";                        // "worker" | "main" | "starting"
  let warned = false;

  /* fingerprint of the loaded AI code, to be sure the worker runs the same code as the page */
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
  function namesOf(sources) {
    const out = new Set();
    for (const src of sources) {
      for (const m of src.matchAll(/^(?:function\s+(\w+)|class\s+(\w+)|const\s+(\w+)\s*=)/gm)) out.add(m[1] || m[2] || m[3]);
    }
    for (const n of SKIP) out.delete(n);
    return [...out];
  }

  function warn(msg, notice) {
    console.warn("[planner] " + msg);
    if (notice && !warned && typeof FX !== "undefined") {
      warned = true;
      FX.banner("AI ON MAIN THREAD", notice, "weather clear", 9000);
    }
  }

  function loadSources() {
    if (loaded) return loaded;
    loaded = (async () => {
      const files = ["js/config.js", "js/map.js", "js/ai.js", "js/ai-worker.js"];
      if (location.protocol === "http:" || location.protocol === "https:") {
        const texts = await Promise.all(files.map(f => fetch(f).then(r => { if (!r.ok) throw new Error(f + ": " + r.status); return r.text(); })));
        return { sources: texts.slice(0, 3), harness: texts[3], bundled: false };
      }
      if (typeof AI_WORKER_BUNDLE === "undefined") throw new Error("js/ai-worker-bundle.js is missing. Run: node build-ai-worker.js");
      return { sources: AI_WORKER_BUNDLE.sources, harness: AI_WORKER_BUNDLE.harness, bundled: true };
    })();
    return loaded;
  }

  function boot() {
    if (ready) return ready;
    ready = (async () => {
      if (typeof Worker === "undefined") throw new Error("this browser has no Web Workers");
      const src = await loadSources();
      const names = namesOf(src.sources);
      const code = src.sources.join("\n;\n") + "\n;\n" + src.harness;
      const url = URL.createObjectURL(new Blob([code], { type: "text/javascript" }));
      const w = new Worker(url);
      const msg = await new Promise((resolve, reject) => {
        const t = setTimeout(() => reject(new Error("the worker did not start")), 10000);
        w.onmessage = e => { clearTimeout(t); resolve(e.data); };
        w.onerror = e => { clearTimeout(t); reject(new Error(e.message || "the worker failed to start")); };
        w.postMessage({ type: "init", names });
      }).catch(err => { w.terminate(); throw err; });
      URL.revokeObjectURL(url);
      if (msg.type !== "ready") { w.terminate(); throw new Error(msg.message || "the worker failed to start"); }
      if (src.bundled && msg.sig !== codeSig(names)) {
        w.terminate();
        const e = new Error("js/ai-worker-bundle.js is out of date. Run: node build-ai-worker.js");
        e.stale = true;
        throw e;
      }
      w.onmessage = onMessage;
      w.onerror = e => failJob("worker error: " + (e.message || "unknown"));
      worker = w;
      mode = "worker";
      return w;
    })().catch(err => {
      mode = "main";
      warn("background planning unavailable (" + err.message + "); planning on the main thread.",
           err.stale ? "Run node build-ai-worker.js to refresh the background AI" : "");
      return null;
    });
    return ready;
  }

  function snapshot() {
    const snap = {
      terrain: state.terrain, waters: state.waters, foods: state.foods, spawns: state.spawns, weather: state.weather,
      protect: state.protect, minor: state.minor, counter: state.counter, towers: state.towers, heat: state.heat, heatVersion: state.heatVersion, ai: state.ai,
      model: state.model, research: state.research, depth: state.depth, wave: state.wave, gold: state.gold
    };
    return typeof structuredClone === "function" ? structuredClone(snap) : JSON.parse(JSON.stringify(snap));
  }

  /* the same job on the main thread: the fallback, and the emergency exit if the worker dies */
  function runOnMain(j, depth, budget) {
    clearTimeout(j.watchdog);
    setTimeout(() => {
      try { finish(j, runPlan(state.towers, depth || j.depth || state.depth, j.opts.alphaBeta, state.wave, state.gold, budget || PLAN_BUDGET_MS, j.opts.compare)); }
      catch (e) { j.reject(e); }
    }, 0);
  }
  function finish(j, r) {
    clearTimeout(j.watchdog);
    if (j.my !== epoch) { j.resolve(null); return; }
    state.plan = r.plan;
    state.candidates = r.candidates;
    j.resolve({ plan: r.plan, nodes: r.nodes, ms: r.ms, reached: r.reached, other: r.other, depth: j.depth, mode });
  }
  function failJob(message) {
    const j = job;
    job = null;
    if (worker) { worker.terminate(); worker = null; }
    ready = Promise.resolve(null);
    mode = "main";
    warn(message + "; planning on the main thread from now on.");
    if (j) runOnMain(j);
  }
  function onMessage(e) {
    const m = e.data;
    if (!job || m.id !== job.id) return;
    if (m.type === "error") { failJob("worker failed: " + m.message); return; }
    const j = job;
    job = null;
    finish(j, m);
  }

  function start(j, w) {
    job = j;
    // safety net: the worker stops itself at the budget, so this only fires if it is stuck
    j.watchdog = setTimeout(() => {
      if (job !== j) return;
      job = null;
      w.terminate(); worker = null; ready = null; mode = "starting";
      warn("the worker did not answer in time; using a quick plan");
      runOnMain(j, 1, 2000);
    }, PLAN_BUDGET_MS + 15000);
    w.postMessage({ type: "plan", id: j.id, snap: j.snap, alphaBeta: j.opts.alphaBeta, compare: j.opts.compare, depth: j.depth, budgetMs: PLAN_BUDGET_MS });
  }

  return {
    get mode() { return mode; },

    /* Take the snapshot now (the AI sees the map as it is at this moment), plan in the background, then lock the plan
       into state.plan / state.candidates. Resolves to { nodes, ms, reached, other } or null if it was cancelled. */
    lock(opts) {
      const my = epoch;
      extendTimeline(state.wave + SPAWN_LOOKAHEAD);   // spawns and weather are rolled here, cheap
      state.bought = [];
      state.boughtAt = [];
      state.plan = null;
      state.candidates = [];
      // what the AI does with what it sees right now: counter units (Hard), and how deep to search (adaptive difficulty)
      state.counter[state.wave] = counterPicks(state.towers, state.wave);
      const boost = state.adapt ? state.adapt.boost : 0, depth = Math.min(3, state.depth + boost);
      state.ai.beam = boost && state.depth >= 3 ? 2 : 0;
      const snap = snapshot();
      return new Promise((resolve, reject) => {
        const j = { id: ++jobId, my, opts, snap, depth, resolve, reject, watchdog: 0 };
        boot().then(w => {
          if (j.my !== epoch) { resolve(null); return; }
          if (!w) runOnMain(j); else start(j, w);
        });
      });
    },

    /* restart or back to the menu: drop the running job and stop the worker so it frees the CPU at once */
    cancel() {
      epoch++;
      const j = job;
      job = null;
      if (j) {
        clearTimeout(j.watchdog);
        j.resolve(null);
        if (worker) { worker.terminate(); worker = null; ready = null; mode = "starting"; }
      }
    }
  };
})();