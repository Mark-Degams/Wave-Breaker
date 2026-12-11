"use strict";

/* PLANNER: runs the AI's route planning (minimax in ai.js) in a Web Worker, so the game keeps drawing at full speed
   while the poachers "plot". The worker gets a snapshot of the game taken the moment the build window opens, which is
   exactly what the AI is allowed to see; whatever you build afterwards stays hidden from it.

   A route is available immediately. The worker publishes each completed search depth during the build window.

   Where the worker's code comes from:
   - served over http(s): fetched from js/*.js, always current;
   - opened by double-click (file://): browsers cannot read other files, so it comes from js/ai-worker-bundle.js, which
     `node build-ai-worker.js` writes. If that bundle is missing or out of date, the game continues
     using the initial route so play can continue. */
const Planner = (() => {
  const SKIP = ["state", "$", "WX"];            // names whose values change while playing
  let jobId = 0, job = null;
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
      FX.banner("BACKGROUND AI UNAVAILABLE", notice, "weather clear", 9000);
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
      w.onmessage = e => { if (worker === w) onMessage(e); };
      w.onerror = e => { if (worker === w) failJob("worker error: " + (e.message || "unknown")); };
      worker = w;
      mode = "worker";
      return w;
    })().catch(err => {
      mode = "main";
      warn("background planning unavailable (" + err.message + "); keeping the initial route.",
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

  function publish(j, result) {
    if (!result.plan || result.reached < j.best.reached) return;
    j.best = { ...result, depth: j.depth };
    state.plan = result.plan;
    if (result.candidates) state.candidates = result.candidates;
  }

  function finish(j) {
    if (job !== j) return;
    job = null;
    clearTimeout(j.watchdog);
    j.resolve(j.best);
  }

  function stopWorker() {
    if (worker) worker.terminate();
    worker = null;
    ready = null;
    mode = "starting";
  }

  function failJob(message) {
    const j = job;
    stopWorker();
    warn(message + "; keeping the best route available.");
    if (j) finish(j);
  }

  function onMessage(e) {
    const m = e.data, j = job;
    if (!j || m.id !== j.id) return;
    if (m.type === "error") { failJob("worker failed: " + m.message); return; }
    if (m.type !== "progress" && m.type !== "plan") return;
    publish(j, m);
    if (m.type === "plan") finish(j);
  }

  return {
    get mode() { return mode; },

    lock(opts) {
      const best = prepareDayPlan();
      const snap = snapshot();
      return new Promise(resolve => {
        const j = { id: ++jobId, depth: best.depth, best, resolve, watchdog: 0 };
        job = j;
        boot().then(w => {
          if (job !== j) return;
          if (!w) { finish(j); return; }
          j.watchdog = setTimeout(() => {
            if (job === j) failJob("the worker did not answer in time");
          }, PLAN_BUDGET_MS + 15000);
          w.postMessage({ type: "plan", id: j.id, snap, alphaBeta: opts.alphaBeta, compare: opts.compare, depth: j.depth, budgetMs: PLAN_BUDGET_MS });
        });
      });
    },

    /* Starting the day keeps the latest published route and frees the worker. */
    cancel() {
      const j = job;
      if (!j) return;
      job = null;
      clearTimeout(j.watchdog);
      j.resolve(null);
      if (worker) stopWorker();
    }
  };
})();
