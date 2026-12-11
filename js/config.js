"use strict";

let GRID = 51, CELLS = GRID * GRID;
function setDifficultyGrid(depth) {
  GRID = DIFFICULTY[depth].grid;
  CELLS = GRID * GRID;
}
const TILE = 16;
const INF = 1e9;
const MOVES = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/* circle: hits every enemy in range each tick. forward: strip in front (length x 2*half+1). single: one shot per
   SNIPER_PERIOD ticks at the tankiest enemy. wall: blocks the path until broken. threat: how scary the AI finds a covered tile. */
const TOWER_TYPES = {
  post:   { cat: "tower", name: "Patrol post",        cost: 20, dmg: 7,  shape: "circle",  range: 4, walker: true, threat: 1,   hp: 60,  color: "#2f6fbf",
            info: "Two rangers roam a 4-tile area on foot and fight poachers one on one. They can't cross water, rivers (bridges are fine) or mountains." },
  watch:  { cat: "tower", name: "Lookout",            cost: 35, dmg: 6,  shape: "circle",  range: 8, hole: 2, ranged: true, high: { range: 1.4, hole: 1.5 }, threat: 0.6, hp: 80,  color: "#2a9d8f",
            info: "Fast shots from far away, but it can't hit anything within 2 tiles. Can be built on a mountain: reach grows to 11 tiles, but the blind zone grows to 3." },
  cannon: { cat: "tower", name: "Net launcher",       cost: 35, dmg: 10, shape: "circle", range: 10, aim: true, ranged: true, planFactor: 0.35, threat: 1.6, hp: 70, color: "#d35400",
            info: "Aim a 2-tile zone within 10 tiles. Far shots can miss." },
  sniper: { cat: "tower", name: "Surveillance drone", cost: 35, dmg: 100, shape: "circle", range: 6, single: true, threat: 1, hp: 50, color: "#1f2937",
            info: "Drone base. The drone flies out, locks on for 2 s, then strikes hard." },
  wall:   { cat: "barrier", name: "Fence line",         cost: 5,  dmg: 0,  shape: "wall",    hp: 150, wall: true, threat: 0, color: "#8d6e63",
            info: "Must be cut through. Can go on bridges." },
  nettrap:   { cat: "barrier", name: "Net trap",   cost: 8,  dmg: 0,  shape: "circle", range: 0, trap: true, net: true, hp: 1, threat: 0.4, color: "#a3b18a",
               info: "One use. The first poacher to step on it springs it: that poacher and up to 2 close by are slowed to a quarter speed for 4 s. Put it on their path; bridges work." },
  spiketrap: { cat: "barrier", name: "Spike trap", cost: 12, dmg: 12, shape: "circle", range: 0, trap: true, wear: 0.5, hp: 60, threat: 1, color: "#9ca3af",
               info: "Hurts every poacher that steps on it. Each point of damage it deals wears down its own health, and it breaks at 0. Ranger stations repair it." },
  drawbridge: { cat: "barrier", name: "Drawbridge", cost: 22, dmg: 0, shape: "wall", hp: 200, wall: true, bridge: true, threat: 0, color: "#a16207",
               info: "A gate on a bridge; click it to open or close it, free. Closed: poachers must cut through it like a fence, and your boats and rangers can't pass either. Open: your boats and rangers pass freely (so do poachers). A bridge blocks patrol boats unless its drawbridge is open, and a broken gate leaves the river cut." },
  medic:  { cat: "support", name: "Ranger station",     cost: 32, dmg: 0,  shape: "circle",  range: 8, support: true, crew: true, walker: true, threat: 0, hp: 60, color: "#22c55e",
            info: "Two rangers walk out to repair damaged patrols within 8 tiles. They are slow on foot and can't cross water or mountains." },
  tranq:  { cat: "tower", name: "Tranquilizer turret", cost: 26, dmg: 4,  shape: "forward", length: 9, half: 0, ranged: true, threat: 0.8, hp: 60, color: "#7c3aed",
            info: "Fires darts down a 9-tile line in front of it (R rotates). Each dart pierces: it hits every poacher on the line. A hit halves a poacher's speed for 2.5 s." },
  marker: { cat: "tower", name: "Marker gun", cost: 28, dmg: 2, shape: "circle", range: 7, ranged: true, mark: true, threat: 0.5, hp: 50, color: "#ef4444",
            info: "Barely hurts, but a poacher it hits is marked: every patrol and trap hurts it 50% more for 4 s. Stack your towers where it reaches." },
  dock:   { cat: "tower", name: "Patrol dock", cost: 40, dmg: 9, shape: "circle", range: 10, wet: true, planFactor: 0.6, threat: 1, hp: 60, color: "#0ea5e9",
            info: "Built on the riverbank. Its patrol boat sails the connected river within 10 tiles of the dock and fights up to 2 poachers at once within 2 tiles of itself, with a gun at the front and one at the back. A bridge stops the boat unless a Drawbridge on it is open. Poachers avoid that strip of shore." },
  light:  { cat: "support", name: "Floodlight",         cost: 16, dmg: 0,  shape: "circle",  range: 4, support: true, light: true, threat: 0, hp: 50, color: "#facc15",
            cone: { range: 8, spread: 0.6 },
            info: "Two modes. Circle: lights 4 tiles all around. Beam: a cone 8 tiles long in one direction (R rotates, C or a click on it switches mode). Poachers in the light can't hide in forest, so ranged shots at them don't miss." },
  shell:  { cat: "support", name: "Sandbag shield", cost: 16, dmg: 0, shape: "circle", range: 0, support: true, shell: true, shield: 100, threat: 0, hp: 1, color: "#c9b27a",
            info: "Click one of your patrols to wrap it in sandbags. They soak up 100 damage before the patrol itself is hit, so saboteurs lose time while your patrols keep shooting. One per patrol; top up a damaged shield for part of the price." },
  radio:  { cat: "support", name: "Radio mast", cost: 30, dmg: 0, shape: "circle", range: 5, support: true, radio: true, noFog: true, threat: 0, hp: 30, color: "#38bdf8",
            info: "Patrols within 5 tiles fire 20% faster (masts don't add up). Fragile, so saboteurs go for it: shield it." },
  camera: { cat: "support", name: "Camera trap", cost: 18, dmg: 0, shape: "circle", range: 5, cone: { range: 11, spread: 0.4 }, support: true, camera: true, noFog: true, threat: 0, hp: 25, color: "#a3e635",
            info: "Intel, not damage. Two modes. Circle: watches 5 tiles all around. Beam: a narrow cone 11 tiles long in one direction (R rotates, C or a click on it switches mode). When a poacher walks through what it watches, that stretch of the AI's hidden route (and a bit ahead) shows for the rest of the day. While one stands you also see the next drop-off zone." },
  nursery: { cat: "special", name: "Wildlife nursery", cost: 50, dmg: 0, shape: "circle", range: 0, support: true, nursery: true, max: 2, threat: 0, hp: 45, color: "#f472b6",
            info: "Restores 1 wildlife every 3 days while it stands (each nursery counts on its own). Slow, fragile, and worth a shield." },
  center: { cat: "special", name: "Visitor center",     cost: 38, dmg: 0,  shape: "circle",  range: 0, support: true, income: 6, threat: 0, hp: 40, color: "#f59e0b",
            info: "Earns +$6 at the end of every day while it stands. Fragile, and saboteurs will go for it." },
  lab:    { cat: "special", name: "Research center",    cost: 55, dmg: 0,  shape: "circle",  range: 0, support: true, lab: true, size: 2, max: 1, threat: 0, hp: 50, color: "#a78bfa",
            snow: true,
            info: "A laboratory (one per reserve). It needs cooling, so it can only be built on snow. Open it to research permanent upgrades: they cost days, not money. A day only counts while the lab is standing, so protect it." }
};
/* shop tabs: every TOWER_TYPES entry has cat: one of these ids. A tab with no towers is hidden, so a new category only needs a line here
   and cat: "special" (or whatever id) on the new tower. */
const SHOP_TABS = [
  { id: "tower",   name: "Towers" },
  { id: "support", name: "Support" },
  { id: "barrier", name: "Barriers" },
  { id: "special", name: "Specials" }
];
/* seconds a patrol takes to build; it does nothing until finished */
const BUILD_TIME = { wall: 8, nettrap: 6, spiketrap: 10, post: 12, watch: 18, cannon: 24, sniper: 30, medic: 16, tranq: 16, light: 14, center: 22, lab: 26, dock: 20, shell: 4, drawbridge: 10, radio: 14, camera: 8, nursery: 24, marker: 16 };
/* traps sit on the path (like fences, bridges allowed). net trap: slow share of speed, seconds, radius in tiles, poachers caught */
const NET_TRAP = { slow: 0.25, time: 4, radius: 1.5, max: 3 };
const onRoad = d => !!(d.wall || d.trap);
/* patrol dock boat: reach = how close (tiles) a poacher has to be to the water for the boat to fight it; speed / roamSpeed in tiles per second */
const BOAT = { reach: 2, speed: 3.2, roamSpeed: 1.3, wait: 0.5, gun: 0.45 };
/* radio mast: patrols within range tiles fire this much faster. camera trap: how many route tiles behind / ahead of a poacher it reveals.
   marker gun: extra damage a marked poacher takes, seconds, and the share of that bonus the AI counts on. nursery: days per wildlife restored. */
const RADIO = { range: 5, rate: 0.2 };
const CAMERA = { back: 4, ahead: 8 };
const MARK = { bonus: 0.5, time: 4, plan: 0.7 };
const NURSERY = { days: 3 };
const WALL_HIT = 0.3;
const WALL_COST = 8;
const WALL_STALL = 8;
const SNIPER_PERIOD = 5;
const SAB_DMG = 10;
const SAB_REACH = 2;
const AIM_R = 2;

const PRICE_STEP = 0.12;
const SELL_REFUND = 0.5;
const REPAIR_RATE = 0.5;
const PROTECT_RADIUS = 1;

const REGION_SIZE = 4;
const REGION_BORDER_GAP = 8;
const CENTER_SIZE = 10;
const SPAWN_TRAIL = 5;
const SPAWN_SEP = REGION_SIZE;
const SPAWN_STEP = [2, REGION_SIZE];
const SPAWN_LOOKAHEAD = 5;
const ZONE_MARGIN = 3;

const THIRST_MAX = 20;
const HUNGER_MAX = 22;
const WATER_COUNT = [8, 8];
const FOOD_COUNT = [8, 8];
/* small sources (springs, berry patches): how many of each, and how many poachers each can feed per day (min, max). Counts scale with DIFFICULTY.res like the big ones. */
const SMALL_COUNT = [2, 2];
const SMALL_CHARGES = [5, 10];   // a random number in this range per source, shown only when you inspect it

const DESERT_DRAIN = 2;
const SNOW_DRAIN = 2;
/* forest cover: a ranged shot (lookout, net launcher, tranquilizer dart) at a poacher standing in forest misses with this chance, unless a floodlight lights it up.
   Close-range patrol rangers and the drone's lock-on are not fooled. The AI plans with the expected damage that still lands. */
const FOREST_MISS = 0.5;
const FOREST_DAMAGE = 1 - FOREST_MISS;
/* tranquilizer dart: a hit slows the poacher to this share of its speed for this many seconds */
const TRANQ = { slow: 0.5, time: 2.5 };
/* ranger station crew: members, walking speed (tiles/s, patrol rangers do 2.6), repair rate (hp/s each) and how close they stand to the patrol they repair */
const STATION = { crew: 2, speed: 1.5, rate: 6, reach: 1.6 };
const MUD_DAMAGE = 2;

const MAX_ROUTES = 8;
const DEEP_ROUTES = 3;
const PER_TYPE_TOP = 2;
const PER_TYPE_DEEP = 1;
const SQUAD_BEAM_TOP = 4;
const SQUAD_BEAM_DEEP = 2;
const SPLIT_COST_LIMIT = 1.3;
const SHARED_START = 3;
const FUTURE_DISCOUNT = 0.5;
/* timing variants of a squad plan (in ticks, 1 tick = 0.8 s): squads staggered one after another, or the main squad held back behind a decoy */
const STAGGER_STEP = 6;
const FEINT_DELAY = 10;
/* where you build is remembered as a blob around each purchase that fades by this factor per day */
const HABIT_DECAY = 0.7;
const HABIT_RADIUS = 3;

const SETUP_SECONDS = 60;
const BUILD_SECONDS = 30;
/* the AI plans in the background and may use the whole build window; it keeps the deepest result finished by then */
const PLAN_BUDGET_MS = BUILD_SECONDS * 1000;
const WAVE_SIZE_BASE = 10;
const WAVE_SIZE_CAP = 30;
const BOSS_EVERY = 5;
const BOSS_HEALTH = 70;
const LATE_GROWTH = 1.06;
const INCOME_PER_DAY = 2;
const ENEMY_GAP = 1.5;
const SPEED_UNIT = 24;

/* speed is in 1/24 tile per tick. tileDrain: meter cost per tile walked. idleDrain: cost per tick spent blocked. */
const TRAITS = {
  hunter:   { name: "Poacher",  speed: 24, tileDrain: 1,   idleDrain: 1,   health: 1,   armor: 0,    leak: 1 },
  runner:   { name: "Scout",    speed: 48, tileDrain: 0.5, idleDrain: 1,   health: 0.5, armor: 0,    leak: 1 },
  porter:   { name: "Porter",   speed: 12, tileDrain: 1,   idleDrain: 0.5, health: 2.5, armor: 0.25, leak: 2 },
  saboteur: { name: "Saboteur", speed: 24, tileDrain: 1,   idleDrain: 1,   health: 0.8, armor: 0,    leak: 1, sabotage: true },
  rover:    { name: "Rover",    speed: 36, tileDrain: 0.75, idleDrain: 1,  health: 0.9, armor: 0,    leak: 1 },
  medic:    { name: "Field medic", speed: 24, tileDrain: 1, idleDrain: 1,   health: 1.2, armor: 0,    leak: 1, heal: 0.04, healRange: 3 },
  tunneler: { name: "Digger",   speed: 18, tileDrain: 1,   idleDrain: 0.5, health: 1.6, armor: 0.15, leak: 1, ignoreWalls: true },
  boss:     { name: "Kingpin",  speed: 12, tileDrain: 1,   idleDrain: 0.5, health: 0,   armor: 0.4,  leak: 3 },
  warlord:  { name: "Warlord",  speed: 18, tileDrain: 1,   idleDrain: 0.5, health: 0,   armor: 0.5,  leak: 4 }
};
/* first day (0-based) each enemy can appear in the late-wave slots */
const UNLOCK = { runner: 1, porter: 3, rover: 5, medic: 7, tunneler: 9 };

/* upgrades: two tracks per patrol (damage, speed), each up to maxLevel. Extra attackers unlock when the two levels add up to attackerAt[n]. */
const UPGRADE = { maxLevel: 8, dmg: 0.22, spd: 0.15, cost: 0.4, grow: 0.35, attackerAt: [4, 9], types: ["post", "watch", "cannon", "sniper", "dock"] };

const RESEARCH = {
  speed:    { name: "Rapid construction",  branch: "build",   at: [0, 0],   max: 3, days: [3, 4, 6],          step: 0.15 },
  prep:     { name: "Extended prep",       branch: "build",   at: [0, 1],   req: [["speed", 1]],   max: 3, days: [3, 5, 7], step: 6 },
  grants:   { name: "Conservation grants", branch: "econ",    at: [1.5, 0], max: 6, days: [3, 4, 5, 6, 8, 10], step: 0.08 },
  supply:   { name: "Bulk supplies",       branch: "econ",    at: [1, 1],   req: [["grants", 1]],  max: 4, days: [4, 5, 6, 8],    step: 0.05 },
  tourism:  { name: "Visitor programs",    branch: "econ",    at: [2, 1],   req: [["grants", 2]],  max: 4, days: [4, 5, 7, 9],    step: 0.25 },
  salvage:  { name: "Salvage",             branch: "econ",    at: [1, 2],   req: [["supply", 1]],  max: 5, days: [3, 4, 6, 9, 20], step: 0.1 },
  repair:   { name: "Field repairs",       branch: "support", at: [3.5, 0], max: 4, days: [3, 4, 5, 7],    step: 0.3 },
  crews:    { name: "Quick crews",         branch: "support", at: [3, 1],   req: [["repair", 1]],  max: 3, days: [3, 4, 6],       step: 0.3 },
  habitat:  { name: "Habitat recovery",    branch: "support", at: [4, 1],   req: [["repair", 2]],  max: 4, days: [4, 5, 7, 9],    step: 1 },
  training: { name: "Ranger training",     branch: "defense", at: [5, 0],   max: 5, days: [4, 5, 6, 8, 10], step: 0.06 },
  tempo:    { name: "Sharpshooting",       branch: "defense", at: [5, 1],   req: [["training", 1]], max: 5, days: [4, 5, 6, 8, 10], step: 0.06 },
  forge:    { name: "Efficient upgrades",  branch: "defense", at: [6, 1],   req: [["training", 1]], max: 5, days: [3, 4, 6, 8, 10], step: 0.06 }
};
const LAB_UPGRADE = {
  rate:  { name: "Throughput",  max: 3, cost: [60, 100, 150], step: 0.5 },
  slots: { name: "Extra bench", max: 2, cost: [90, 150] }
};
const freshResearch = () => ({ levels: {}, active: [], lab: { rate: 0, slots: 0 } });
const researchLv = id => (state.research && state.research.levels[id]) || 0;
const labLv = key => (state.research && state.research.lab && state.research.lab[key]) || 0;
const researchBonus = id => researchLv(id) * RESEARCH[id].step;
const researchRate = () => 1 + labLv("rate") * LAB_UPGRADE.rate.step;
const researchSlots = () => 1 + labLv("slots");
const researchUnlocked = id => (RESEARCH[id].req || []).every(([r, lv]) => researchLv(r) >= lv);
const researchDaysLeft = a => Math.max(1, Math.ceil(a.left / researchRate()));
const buildTimeOf = type => Math.max(2, Math.round(BUILD_TIME[type] * (1 - researchBonus("speed"))));
const buildWindow = () => BUILD_SECONDS + researchBonus("prep");
const incomeMult = () => 1 + researchBonus("grants");
const sellRefund = () => Math.min(1, SELL_REFUND + researchBonus("salvage"));

const WEATHER = {
  clear:   { name: "Clear",     note: "No effect." },
  heat:    { name: "Heat wave", note: "Water drains 1.5x faster.", thirst: 1.5 },
  cold:    { name: "Cold snap", note: "Rations drain 1.5x faster.", hunger: 1.5 },
  fog:     { name: "Fog",       note: "Tower reach is 30% shorter.", range: 0.7 },
  storm:   { name: "Storm",     note: "Poachers move slower; your strongest tower is offline.", speed: 0.75, disable: true },
  drought: { name: "Drought",   note: "One waterhole has dried up." }
};
const WEATHER_POOL = ["clear", "clear", "clear", "heat", "heat", "cold", "cold", "fog", "storm", "drought"];

const OPEN = 0, MOUNTAIN = 1, MUD = 2, WATER = 3, FOOD = 4, DESERT = 5, SNOW = 6, FOREST = 7, RIVER = 8, BRIDGE = 9;

/* one rule bundle per difficulty; depth is the minimax depth. res: waterholes and caches on the map (1 = base amount, 1.5 = half as many again) */
const DIFFICULTY = {
  1: { name: "Easy",   grid: 51, growth: 0.3,  lives: 15, gold: 160, income: 45, kill: 1, maxSquads: 1, res: 1, armor: 0,   sabotage: false },
  2: { name: "Normal", grid: 65, growth: 0.45, lives: 12, gold: 105, income: 30, kill: 1, maxSquads: 2, res: 1.3, armor: 1,   sabotage: true },
  3: { name: "Hard",   grid: 80, growth: 0.6,  lives: 10, gold: 105, income: 32, kill: 0, maxSquads: 3, res: 1.5, armor: 1.3, sabotage: true }
};

/* feint / stagger: bonus (in expected wildlife lost) the AI gives a timing variant of a plan. area: how strongly the AI expects you to build where you built before. beam: extra routes tried when the AI is boosted. */
const AI_BASE = { w1: 1, w2: 3, w3: 8, overlap: 6, heat: 2, guess: 0.35, pSniper: 3, pCannon: 2, pPost: 1, splitFrom: 2, area: 1, feint: 0.25, stagger: 0.1, beam: 0 };
/* Normal uses tuned values; Easy and Hard use the base values */
const AI_PRESETS = {
  1: { ...AI_BASE },
  2: { w1: 4.12, w2: 9.78, w3: 11.79, overlap: 9.22, heat: 0.79, guess: 0.42, pSniper: 2, pCannon: 4.51, pPost: 3.75, splitFrom: 2, area: 1, feint: 0.25, stagger: 0.1, beam: 0 },
  3: { ...AI_BASE }
};

const state = {
  terrain: [], waters: [], foods: [], minor: [], spawns: [], weather: [], protect: [],
  towers: [], heat: [], heatVersion: 0,
  ai: { ...AI_BASE },
  model: null,
  depth: 2, maxLives: 12, lives: 12, wave: 0, gold: 90,
  selected: "post", dir: 0, lightCone: false, hover: null, aiming: null,
  phase: "home",
  plan: null, lastPlan: null, candidates: [],
  bought: [], boughtAt: [], research: freshResearch(), nurseryDays: 0,
  counter: {}, adapt: { clean: 0, boost: 0 },
  rt: null, countdown: 0, message: ""
};

const $ = id => document.getElementById(id);