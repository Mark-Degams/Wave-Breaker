# Wave Breaker

A tower defense game where the enemy AI plans its own route for each wave and expects the player to counter it with a tower. You are the rangers; the AI is the poachers.

CSC171-CS3 project by Rey Mark Degamo.

## Run
Open `index.html` in a browser. No install, no server, no libraries.

## Rules (v2)
- 45x45 map (set by `GRID` in `config.js`; terrain and resource amounts scale with it). The **whole border is the goal**: a poacher that reaches any edge tile costs 1 life. The AI chooses the exit side as well as the path.
- Each wave spawns from one tile inside a random **4x4 spawn region**, 10 to 14 tiles from the nearest edge, so spawns form a ring around a large middle. All 10 regions are rolled at game start, but you only see the current one. The AI knows the next one for its lookahead; you do not. The route stays hidden.
- **Thirst and hunger** drop by 1 per tile walked (thirst max 14, hunger max 16). Walking over a water tile refills thirst, over a food tile refills hunger. If a meter hits 0 the whole wave dies there. A straight dash to the edge is not possible from most spawns, so the AI must detour through water and food. The AI can chain any number of refills, and it only plans routes that survive.
- **Terrain** shapes the routes so poachers do not run in a straight line:
  - **Mountains:** long ridges with a few gaps. Nobody can walk or build on them.
  - **Rivers:** 1-2 lines across the map, crossable only at 2-3 bridges (you cannot build on bridges).
  - **Desert:** each tile costs 2 thirst. **Snow:** each tile costs 2 hunger.
  - **Forest:** your towers deal half damage to poachers inside it. **Mud:** double damage.
  - You cannot build on mountains, rivers, bridges, water or food, or next to the current spawn region.
- 3 starting towers, then 1 tower per wave. 15 lives. Survive 10 waves.

## Files
| File | What it holds |
|---|---|
| `index.html` | home screen, game screen, vector art |
| `css/style.css` | styles (light and dark mode) |
| `js/config.js` | settings, terrain types, difficulty table, shared game state |
| `js/map.js` | helpers, danger map, map generator (ridges, rivers, desert/snow/forest patches, resources, spawn rolls, reachability check) |
| `js/astar.js` | binary heap, multi-goal search, meters, candidate routes by exit side and weight |
| `js/minimax.js` | evaluation, minimax with alpha-beta |
| `js/pso.js` | PSO that tunes the danger weights |
| `js/render.js` | canvas drawing and the HUD |
| `js/game.js` | screens, waves, clicks, buttons |

## AI
- **Route search:** A* with a zero heuristic (the goal is any border tile, so there is no single target) on a binary heap. One run gives the cost to every tile, so legs between the spawn, every water and food spot, and the border are planned from stored maps. A small second search over "standing on this resource with these meter levels" chains any number of refills. The AI keeps the cheapest feasible itinerary per exit side and danger weight, plus variants that skip one stop (up to 8 candidates).
- **Minimax with alpha-beta:** enemy route = MAX, player tower = MIN, depth 1 to 3. A route that dies of thirst or hunger scores 0 survivors. The player cannot see the route, so 35% of a route's score ignores the player's reply tower (survivors against the towers already standing), and each wave further ahead counts half as much. This stops the AI from walking into heavy defenses just because a perfect reply would also kill it. The next wave's spawn is known, so the lookahead uses it. Deeper plies use fewer routes and tower replies.
- **PSO:** tunes the 3 danger weights on a fresh map, with a small budget.

## Difficulty (sets the minimax depth)
| Level | Depth | Enemy health growth per wave | Extra rule |
|---|---|---|---|
| Easy | 1 | +30% | none |
| Normal | 2 | +45% | none |
| Hard | 3 | +60% | 2+ poachers get through: one tower is destroyed |

The player has 15 lives. Survive 10 waves to win.