# Wave Breaker

A browser tower defense game in vanilla JS, no libraries. You are the reserve rangers; the AI plans the poachers' routes and adapts to how you defend.

CSC171-CS3 project by Rey Mark Degamo.

## Run
Open `index.html`. No install, no server.

## Rules (v3)
- **Map:** 45x45. The whole border is the goal: every poacher that reaches an edge tile costs wildlife (1 life; porters 2, the kingpin 3). The AI chooses the exit side.
- **Days:** 10, each from a hidden 4x4 drop-off zone 10 or more tiles from every edge. The AI knows the next zone and the whole weather forecast; you see the current ones. The route stays hidden.
- **Meters:** every poacher has its own thirst (14) and hunger (16). Entering a tile costs that tile's drain (desert 2x water, snow 2x rations); standing blocked at a fence or sabotaging costs per tick. Waterholes and caches refill. A meter at 0 ends that poacher.
- **Terrain:** mountains and rivers (bridges only) block movement. Forest halves tower damage, mud doubles it. You cannot build on bridges (fence lines excepted), water, caches, near the spawn zone, or on the 3x3 around a waterhole or cache.
- **Poachers:** poacher (baseline), scout (twice as fast, fragile, half drain per tile), porter (half speed, armored, 2 lives), saboteur (stops within 2 tiles of a patrol and wears it down), kingpin (days 5 and 10, armored, 3 lives).
- **Squads:** from day 3 the wave splits into 2 squads (3 from day 6, Hard only). Each squad takes its own route: the AI plans the second with A* penalizing the first route's tiles, within 130% of the cheapest cost.
- **Weather:** heat wave (water 1.5x), cold snap (rations 1.5x), fog (tower reach -30%), storm (poachers slower, your strongest tower offline), drought (a waterhole dries up).
- **Patrols:** all have hit points. Damage persists between incursions; Repair costs funding, destroyed patrols are gone. Prices rise 8% per patrol of the same type; Sell refunds half.
- **Funding:** start amount, +income per incursion, +$1 per apprehension (not on Hard). 

## Real time and timers
- Poachers walk continuously at their own speed (baseline 1.25 tiles/s). Towers fire on cooldowns and shots are projectiles with travel time. The speed button cycles 1x, 2x, 4x.
- **Day 1:** 60 s to build. The AI plans against the empty map and locks its route at once.
- **Day 2 onward:** the 30 s build countdown starts when the last poacher is gone, with the next route already locked. Press Start to begin early. You can keep building while a day runs; selling is disabled then.
- `js/realtime.js` is the real-time sim. `js/battle.js` is now only the AI's tick-based planner model, so its predictions are estimates.

## Difficulty
| Level | Depth | Wildlife | Start | Income | Squads | Armor | Saboteurs |
|---|---|---|---|---|---|---|---|
| Easy | 1 | 15 | $160 | $45 | 1 | none | no |
| Normal | 2 | 12 | $105 | $30 | up to 2 | yes | yes |
| Hard | 3 | 10 | $105 | $32 | up to 3 | heavier | yes, no bounty |

## Controls
Drag to pan, pinch or Ctrl + scroll to zoom, WASD or arrows to move the camera, `+`/`-` to zoom. `0` or Esc is the Inspect tool (hover any tile for details, nothing is placed). `1` to `5` select a patrol, `6` is Sell, `R` rotates a net launcher. The `!` on a patrol card shows its stats.

## Files
| File | What it holds |
|---|---|
| `index.html` | page shell and script order |
| `js/views/*.js` | markup of the home screen, game screen and animated backdrop |
| `css/style.css`, `home.css`, `backdrop.css` | game, home and backdrop styling |
| `js/sprites.js` | 16x16 pixel-art atlas, baked once to offscreen canvases |
| `js/config.js` | tower, trait, weather and difficulty tables, AI presets, shared state |
| `js/map.js` | helpers, tower footprints, weather context, map generator, spawn rolls |
| `js/astar.js` | heap, Dijkstra/A*, meter-aware chained planning, candidate routes, squad routes |
| `js/battle.js` | tick-based wave model the AI plans with |
| `js/realtime.js` | real-time wave sim: movement, cooldowns, projectiles |
| `js/minimax.js` | minimax with alpha-beta over squad plans, opponent model |
| `js/engine.js` | game rules without the DOM: build, sell, repair, plan, finish a wave |
| `js/bots.js` | scripted players (spammer, balanced, wall-heavy, sniper-focused) |
| `js/pso.js` | PSO that tunes the AI against the bots |
| `js/render.js` | canvas drawing, camera, tooltip, shop dock and HUD |
| `js/game.js` | wave flow and input |
| `tools/` | Node tests, balance validation and the calibration runner |

## AI
- **A\*:** a zero heuristic (the goal is any border tile) on a binary heap. A second search over "standing on this resource with these meter levels" chains any number of refills and picks an exit tile the meters can reach. Per-tile extra costs carry a heat map of where past incursions were stopped and the squad overlap penalty.
- **Minimax with alpha-beta:** enemy = MAX (one route per squad), player = MIN (a purchase). Depth 1 to 3. Part of the score ignores the reply (the player cannot see the route) and each incursion further ahead counts half. The player's replies follow an opponent model: the AI tracks which patrol types you actually buy and how many per incursion, and only considers those.
- **PSO:** tunes 10 AI parameters (danger weights, overlap penalty, heat weight, blend, saboteur target priorities, split timing). Fitness is how close the four scripted bots' win rate gets to the target: 85% Easy, 55% Normal, 25% Hard. Normal's preset came from PSO; Easy and Hard kept the base values, which already met their targets.

## Tools
`node tools/test-realtime.js [depth] [seed]` plays 10 days headless with the real-time sim, `node tools/test-ui-rt.js` runs the page scripts against a stub DOM. `node tools/test-engine.js`, `test-planner.js`, `test-ui.js` check the simulation, planner and UI path. `node tools/validate.js <1|2|3> <games per bot>` measures bot win rates. `node tools/calib.js <depth> <seconds>` runs a resumable PSO chunk.