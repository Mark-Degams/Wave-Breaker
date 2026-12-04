const G = require("./lib").load(["config", "map", "astar", "battle", "minimax", "engine", "bots", "pso"]);
const depth = +process.argv[2], per = +process.argv[3];
const t0 = performance.now();
let wins = 0, n = 0, lives = 0; const byBot = {};
Object.keys(G.BOTS).forEach((name, b) => {
  let w = 0;
  for (let g = 0; g < per; g++) { const r = G.playMatch(depth, name, 31337 + g * 101 + b * 7); w += r.won; wins += r.won; n++; lives += r.lives; }
  byBot[name] = w + "/" + per;
});
console.log(`${G.DIFFICULTY[depth].name}: player win rate ${(100 * wins / n).toFixed(0)}% over ${n} fresh matches (target ${G.WIN_TARGET[depth] * 100}%), avg lives left ${(lives / n).toFixed(1)}, by bot ${JSON.stringify(byBot)}, ${((performance.now() - t0) / 1000).toFixed(0)}s`);
