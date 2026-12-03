"use strict";

/* ===== Game settings ===== */
const GRID = 45;                 // the map is GRID x GRID tiles (terrain amounts scale with it)
const CELLS = GRID * GRID;
const SCALE = GRID / 30;         // terrain amounts were tuned on 30x30 and scale with the board
const AREA = SCALE * SCALE;
const TILE = 16;                 // pixels per tile (45 x 16 = 720 px canvas)
const INF = 1e9;
const MOVES = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/* ===== Towers: bought with gold ===== 
   circle  : hits EVERY enemy inside `range` tiles, every tile it walks
   forward : hits every enemy in a strip in front of it (`length` tiles, 2 x half + 1 wide); the player picks the facing
   wall    : not a shooter. Enemies on its tile must break it first (wall hp, damage = the health they have left)
   single  : (sniper) every SNIPER_PERIOD tiles of walking it shoots ONE enemy: the tankiest one in range
   dmg     : damage per hit. threat: how scary the AI finds a tile covered by it (route planning). */
const TOWER_TYPES = {
  post:   { name: "Ranger post", cost: 20, dmg: 7,  shape: "circle",  range: 4, threat: 1,   color: "#2f6fbf",
            info: "Balanced. Circle of 4 tiles." },
  watch:  { name: "Watchtower",  cost: 30, dmg: 2,  shape: "circle",  range: 6, threat: 0.5, color: "#2a9d8f", max: 3,
            info: "Weak but wide. Max 3." },
  cannon: { name: "Dart cannon", cost: 35, dmg: 16, shape: "forward", length: 6, half: 1, threat: 1.6, color: "#d35400",
            info: "High damage, only a strip in front. Pick its facing." },
  sniper: { name: "Sniper",      cost: 35, dmg: 45, shape: "circle",  range: 6, single: true, threat: 1, color: "#1f2937",
            info: "One target at a time: the tankiest." },
  wall:   { name: "Wall",        cost: 10, dmg: 0,  shape: "wall",    hp: 150, wall: true, threat: 0, color: "#8d6e63",
            info: "Poachers must break it; stronger ones break it faster." }
};
const WALL_HIT = 0.3;            // each enemy stopped at a wall hits it for this share of the health it has left, every tick
const WALL_COST = 8;             // extra route cost of a wall tile (the AI avoids walls when a cheap way around exists)
const WALL_STALL = 4;            // ticks the AI ASSUMES it loses at a wall when planning routes. The real wait comes from the battle sim
                                 // (first poacher at a fresh wall: about 11 ticks in wave 1, about 6 in wave 10), so this is a tuning lever
const SNIPER_PERIOD = 2;         // a sniper shoots once every 2 tiles of walking

/* gold */
const START_GOLD = 120;
const WAVE_INCOME = 25;          // gold at the end of every wave
const KILL_GOLD = 1;             // plus this per poacher stopped by your towers
const PER_TYPE_TOP = 2;          // tower spots per type the AI assumes you might pick (top of the search)
const PER_TYPE_DEEP = 1;         // ...and at deeper plies

/* spawn regions */
const REGION_SIZE = 4;           // each wave spawns inside a 4 x 4 region
const REGION_BORDER_GAP = 10;    // region is at least this many tiles from every border
const REGION_MAX_GAP = 14;       // the FIRST region's nearest border is at most this far (spawns form a ring on big boards)
const SPAWN_RANGE = 5;           // later regions stay within +-5 tiles of the first one (about a 15 x 15 area)
const ZONE_MARGIN = 3;           // no-build margin around the current spawn region

/* resources: every poacher has its own meters. They drop every TICK it stands on a tile (so waiting at a wall costs too);
   at 0 that poacher is out. Walking over water or food refills it. */
const THIRST_MAX = 14;
const HUNGER_MAX = 16;
const WATER_COUNT = [8, 8];      // min, max water spots on a 30x30 board (multiplied by AREA: 18 on 45x45)
const FOOD_COUNT = [8, 8];       // min, max food spots on a 30x30 board (multiplied by AREA: 18 on 45x45)

/* terrain effects */
const DESERT_DRAIN = 2;          // a desert tile costs 2 thirst
const SNOW_DRAIN = 2;            // a snow tile costs 2 hunger
const FOREST_DAMAGE = 0.5;       // towers deal half damage to enemies standing in forest
const MUD_DAMAGE = 2;            // towers deal double damage in mud (enemies are slowed)

/* route candidates */
const MAX_ROUTES = 8;            // routes the AI considers at the top of the search
const DEEP_ROUTES = 3;           // routes at deeper plies (keeps depth 3 fast)

/* how the AI scores a route (the player cannot see the route, so a perfect reply is not guaranteed) */
const GUESS_BLEND = 0.35;        // share of the score that ignores the player's reply tower
const FUTURE_DISCOUNT = 0.5;     // a wave one step further ahead counts half as much

const MAX_LIVES = 15;
const MAX_WAVES = 10;
const ENEMIES_PER_WAVE = 10;

const MS_PER_TILE = 60;          // enemy walking speed
const ENEMY_GAP = 1.5;           // tiles between enemies in a wave

/* terrain types */
const OPEN = 0, MOUNTAIN = 1, MUD = 2, WATER = 3, FOOD = 4, DESERT = 5, SNOW = 6, FOREST = 7, RIVER = 8, BRIDGE = 9;

/* difficulty = minimax depth; growth = enemy health growth per wave */
const DIFFICULTY = {
  1: { name: "Easy",   growth: 0.3 },
  2: { name: "Normal", growth: 0.45 },
  3: { name: "Hard",   growth: 0.6 }
};

const DEFAULT_WEIGHTS = [1, 3, 8];   // danger weights used by the route search (PSO can change them)

/* ===== Shared game state ===== */
const state = {
  terrain: [],
  waters: [],              // tile ids of water spots
  foods: [],               // tile ids of food spots
  spawns: [],              // pre-rolled: one { region: [rx, ry], tile: [x, y] } per wave
  towers: [],
  weights: DEFAULT_WEIGHTS.slice(),
  depth: 2,
  lives: MAX_LIVES,
  wave: 0,
  gold: START_GOLD,
  selected: "post",       // tower type the player is about to place
  dir: 0,                  // facing of the next directional tower: 0 up, 1 right, 2 down, 3 left
  hover: null,
  phase: "home",           // home | setup | idle | place | run | over
  route: null,             // the path locked by the AI for this wave
  routeInfo: null,         // the full route object (meters, death point, exit side)
  lastRoute: null,         // the previous wave's path (drawn faintly)
  candidates: [],          // all paths the AI considered
  anim: null,
  message: "",
  timer: null
};

const $ = id => document.getElementById(id);