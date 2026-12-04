const fs = require("fs"), vm = require("vm");
const mk = () => new Proxy(function () {}, {
  get(t, k) {
    if (k === "style") return t.__style || (t.__style = {});
    if (k === "classList") return { toggle() {}, add() {}, remove() {} };
    if (k === "children") return t.__ch || (t.__ch = Array.from({ length: 20 }, mk));
    if (k === "checked") return false;
    if (k === "value") return t.__value === undefined ? "2" : t.__value;
    if (k === "querySelectorAll" || k === "forEach") return () => [];
    if (k === "getContext") return () => mk();
    if (k === "getBoundingClientRect") return () => ({ left: 0, top: 0, width: 720, height: 720 });
    if (k === "dataset") return {};
    if (typeof k === "symbol") return undefined;
    return t[k] !== undefined ? t[k] : mk();
  },
  set(t, k, v) { t[k] = v; return true; },
  apply() { return mk(); }
});
const els = {};
const document = { getElementById: id => els[id] || (els[id] = mk()), querySelector: () => mk(), querySelectorAll: () => [], createElement: () => mk(), body: mk(), addEventListener() {} };
const windowStub = { innerWidth: 1280, innerHeight: 800, addEventListener() {} };
let rafQ = [];
const ctx = vm.createContext({ console, performance, Math, document, window: windowStub, setTimeout: () => 0, clearTimeout() {}, requestAnimationFrame: f => rafQ.push(f) });
const rd = f => fs.readFileSync(`${__dirname}/../js/${f}.js`, "utf8").replace('"use strict";', "");
vm.runInContext(["config", "map", "astar", "battle", "minimax", "engine", "bots", "pso", "sprites", "render", "game"].map(rd).join("\n") +
  "\nthis.G = new Proxy({}, { get: (_, k) => eval(k), set: (_, k, v) => { eval(k + ' = v'); return true; } });", ctx);
const G = ctx.G, S = G.state;
const click = (x, y) => G.handleCanvasClick({ clientX: x * 16 + 8, clientY: y * 16 + 8 });

for (const depth of [1, 2, 3]) {
  G.startGame(depth);
  console.log(`\n== ${S.depth} (${G.DIFFICULTY[depth].name}) gold ${S.gold} lives ${S.lives}/${S.maxLives}`);
  // click-build: find buildable tiles
  let built = 0;
  for (let y = 12; y < 33 && built < 3; y += 3) for (let x = 12; x < 33 && built < 3; x += 5) { S.selected = "post"; const before = S.towers.length; click(x, y); if (S.towers.length > before) built++; }
  const g0 = S.gold; const t0 = S.towers[0];
  S.selected = "sell"; click(t0[0], t0[1]);
  console.log(`built ${built}, sold one: gold ${g0} -> ${S.gold}, towers ${S.towers.length}; message: ${S.message}`);
  const waterTile = S.waters[0]; S.selected = "post"; click(G.tileX(waterTile) + 1, G.tileY(waterTile));
  console.log("build next to water ->", S.message.slice(0, 60));

  S.selected = "hand"; const nb = S.towers.length; click(30, 30); console.log("inspect tool places nothing:", S.towers.length === nb);
  S.selected = "post";
  S.towers[0][4] = 10; const g1 = S.gold; document.getElementById("shop"); G.updateShop(); const rep = G.repairAll(); console.log(`repair: ${rep.count} for $${rep.spent}, gold ${g1} -> ${S.gold}`);
  G.startFirstWave();
  for (let wave = 0; wave < 10 && S.phase !== "over"; wave++) {
    if (S.phase === "idle") G.startWave();
    if (wave === 0) console.log("lock msg:", S.message.slice(0, 160));
    S.lives = S.maxLives; S.gold = 300;
    if (S.plan) { S.selected = ["post", "cannon", "sniper", "wall", "watch"][wave % 5]; const p = S.plan.routes[0].path; for (const f of [0.2, 0.4, 0.6, 0.8]) { const tile = p[Math.floor(p.length * f)]; click(G.tileX(tile) + 2, G.tileY(tile) + 2); } }
    G.runWave();
    if (S.phase === "run") { S.anim.pos = 10; const html = []; for (let tx = 8; tx < 36; tx += 3) html.push(G.getTileTooltipHTML(tx, tx)); if (!html.every(h => h.length > 0)) throw new Error("empty tooltip"); }
    let now = 0, frames = 0;
    while (S.phase === "run" && frames++ < 8000) { now += 16; const f = rafQ.shift(); if (!f) break; f(now); }
    if (wave % 3 === 0 || wave === 9) console.log(`wave ${wave + 1}: phase=${S.phase} lives=${S.lives} | ${S.message.slice(0, 230)}`);
  }
}
console.log("\nUI SMOKE TEST: no exceptions");
