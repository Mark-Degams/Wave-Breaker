"use strict";

/* ===== Game settings ===== */
const GRID = 45;                 // the map is GRID x GRID tiles (terrain amounts scale with it)
const CELLS = GRID * GRID;
const SCALE = GRID / 30;         // terrain amounts were tuned on 30x30 and scale with the board
const AREA = SCALE * SCALE;
const TILE = 16;                 // pixels per tile (45 x 16 = 720 px canvas)
const INF = 1e9;
const MOVES = [[1, 0], [-1, 0], [0, 1], [0, -1]];

const TOWER_RANGE = 4;           // tiles
const TOWER_DAMAGE = 7;          // damage per route tile inside a tower's range
const TOWER_CANDIDATES = 6;      // tower spots the AI assumes the player might pick

/* spawn regions */
const REGION_SIZE = 4;           // each wave spawns inside a 4 x 4 region
const REGION_BORDER_GAP = 10;    // region is at least this many tiles from every border
const REGION_MAX_GAP = 14;       // ...and its nearest border is at most this far (spawns form a ring on big boards)
const ZONE_MARGIN = 3;           // no-build margin around the current spawn region

/* resources: a meter drops by 1 per tile walked; at 0 the whole wave dies */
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
const DEEP_TOWERS = 4;           // tower replies at deeper plies

/* how the AI scores a route (the player cannot see the route, so a perfect reply is not guaranteed) */
const GUESS_BLEND = 0.35;        // share of the score that ignores the player's reply tower
const FUTURE_DISCOUNT = 0.5;     // a wave one step further ahead counts half as much

const MAX_LIVES = 15;
const MAX_WAVES = 10;
const ENEMIES_PER_WAVE = 10;
const START_TOWERS = 3;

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
  setupLeft: START_TOWERS,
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