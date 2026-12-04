"use strict";

/* Scripted players for balance testing. They are blind to the locked route: they only see the map, the current
   spawn region, a zero-tower route guess and last wave's route, like a human would. */
const BOTS = {
  spammer:  ["post"],
  balanced: ["post", "cannon", "watch", "post", "sniper"],
  walls:    ["wall", "post", "wall", "cannon", "post"],
  sniper:   ["sniper", "post", "sniper", "cannon"]
};

function makeBot(name) {
  const order = BOTS[name];
  let next = 0;

  const guessPaths = () => {
    const wave = state.wave;
    return withWeather(wave, () => {
      const paths = routes([], spawnTile(wave), 4, [0], null, "bot").map(r => r.path);
      if (state.lastPlan) for (const r of state.lastPlan.routes) paths.push(r.path);
      return paths;
    });
  };

  return {
    buy(share) {
      if (totalRepairCost() <= state.gold * 0.3) repairAll();
      const budget = Math.floor(state.gold * share), floor = state.gold - budget;
      const paths = guessPaths();
      for (let bought = 0, misses = 0; bought < 14 && misses < order.length; ) {
        const type = order[next++ % order.length];
        const def = TOWER_TYPES[type];
        if (towerPrice(type) > state.gold - floor || (def.max && ownedCount(state.towers, type) >= def.max)) { misses++; continue; }
        const spots = withWeather(state.wave, () => rankSpots(state.towers, paths, state.wave, 3)[type]);
        const spot = spots.find(s => buildTower(s.tower[0], s.tower[1], type, s.tower[3]).ok);
        if (spot) { bought++; misses = 0; } else misses++;
      }
    }
  };
}

function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function playMatch(depth, botName, seed) {
  const saved = Math.random;
  if (seed !== undefined) Math.random = seededRandom(seed);
  try { return playMatchInner(depth, botName); } finally { Math.random = saved; }
}

function playMatchInner(depth, botName) {
  newMatch(depth);
  const bot = makeBot(botName);
  bot.buy(0.55);
  while (state.wave < MAX_WAVES && state.lives > 0) {
    planWave(true);
    state.phase = "place";
    bot.buy(1);
    finishWave(runSim(false), true);
    state.phase = "idle";
  }
  return { won: state.lives > 0, lives: state.lives };
}

function winRate(depth, games, seedBase) {
  let wins = 0, total = 0, lives = 0;
  Object.keys(BOTS).forEach((name, b) => {
    for (let g = 0; g < games; g++) {
      const r = playMatch(depth, name, seedBase === undefined ? undefined : seedBase + g * 17 + b);
      wins += r.won ? 1 : 0; total++; lives += r.lives;
    }
  });
  return { rate: wins / total, avgLives: lives / total };
}