const fs = require("fs");
const G = require("./lib").load(["config", "map", "astar", "battle", "minimax", "engine", "bots", "pso"]);
const depth = +process.argv[2], budgetSec = +process.argv[3] || 240;
const particles = +process.argv[4] || 5, rounds = +process.argv[5] || 2, games = +process.argv[6] || 2;
const file = `${__dirname}/swarm_${depth}.json`;
let swarm, seed;
if (fs.existsSync(file)) ({ swarm, seed } = JSON.parse(fs.readFileSync(file)));
else { swarm = G.createSwarm(depth, particles, G.AI_PRESETS[depth]); seed = 424242 + depth * 1000; }
const t0 = Date.now();
let steps = 0, more = swarm.round < rounds;
while (more && (Date.now() - t0) / 1000 < budgetSec) {
  more = G.stepSwarm(swarm, rounds, games, seed);
  steps++;
  fs.writeFileSync(file, JSON.stringify({ swarm, seed }));
}
const done = swarm.round >= rounds;
console.log(`depth ${depth}: ${steps} evals this run, round ${swarm.round}/${rounds} index ${swarm.index}, best fit ${swarm.bestFit.toFixed(3)} (rate ${swarm.bestRate}), ${done ? "FINISHED" : "more to do"}`);
if (swarm.best) console.log(JSON.stringify(G.aiFromVector(swarm.best)));