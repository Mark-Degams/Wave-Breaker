# Application architecture

[Documentation index](WAVE-BREAKER.md) · [AI planning](AI-PLANNING.md) · [Setup and maintenance](SETUP-AND-MAINTENANCE.md)

Wave Breaker runs in one HTML page using classic scripts, Canvas 2D, CSS, Web Audio and a Web Worker. Scripts share top-level declarations, so the order in `index.html` is part of the application. The general sequence is view markup, shared rules, engine and planner, live simulation, art, rendering and overlays, then input and the game loop.

## Source map

| Path | Responsibility |
| --- | --- |
| `index.html` | Defines the home and game roots, loads styles and fonts, and sets script order. |
| `js/views/home-view.js` | Injects the Play intro, difficulty cards and planner options. Draws the interactive pixel-art home scene. |
| `js/views/game-view.js` | Injects the board canvas, HUD, shop container, loading screen, pause menu and end screen. |
| `js/views/backdrop-view.js` | Draws decorative reserve scenery around the gameplay board. |
| `js/config.js` | Shared constants and match state, shop definitions, enemy traits, weather, research and AI tuning. |
| `js/map.js` | Tile helpers, procedural terrain, footprints, placement rules, protected zones, weather scope, river connectivity and the rotating forecast. |
| `js/ai.js` | Shortest-path search, resource-aware route candidates, wave composition, tick evaluator and minimax. |
| `js/engine.js` | Match reset, purchase and sale rules, repairs, targeting controls, research actions, adaptation and end-of-day settlement. |
| `js/planner.js` | Background planner lifecycle, job snapshots, cancellation, result handling and fallback. |
| `js/ai-worker.js` | Worker message protocol and planning entry point. Loaded into the worker by the planner. |
| `js/ai-worker-bundle.js` | Generated worker source for double-click launch. |
| `js/realtime.js` | Active incursion state, movement, combat, projectiles, kills, escape accounting, route intel and result conversion. |
| `js/sprites.js` | In-code pixel sprites and a cached canvas atlas for map pieces, patrols, enemies and icons. |
| `js/terrain-art.js` | Bakes contour, color and decoration into a terrain canvas from the logical grid. |
| `js/render.js` | Map layers, camera, terrain tooltip, placement preview, shop, Inspect card and HUD. |
| `js/fx.js` | Web Audio tones, visual effects, weather particles, ambient animals, day summary, shop drag-and-drop and fullscreen. |
| `js/research.js` | Research tree, project and lab-upgrade UI, and research overlay controls. |
| `js/game.js` | Home/game transitions, loading stages, planning launch, countdown, simulation loop, commands and best-day storage. |
| `css/style.css` | Map layout, camera viewport, major game UI and shared styles. |
| `css/home.css` | Home screen, intro, difficulty cards, and home-scene layout. |
| `css/fx.css` | Effect overlays, banners, summaries and related presentation. |
| `build-ai-worker.js` | Dependency-free Node script that bundles shared planning code and the worker harness. |
| `.gitignore` | Ignores ZIP files and the `_backup_before_cleanup` directory. |

## Match lifecycle

| Phase | What happens |
| --- | --- |
| `home` | The player chooses difficulty and planning options. |
| `setup` | `newMatch()` creates the reserve, initializes the match and opens day 1 preparation. `lockPlan()` starts planning. |
| `place` | After a completed day, settlement pays income and starts planning for the next day against the new board. |
| `run` | `runDay()` initializes the real-time state with the locked plan. Frames advance construction, repairs, enemies and combat. |
| `over` | At zero wildlife, the run stops and the app displays the completed-day count and best for this difficulty. |

Pause, loading and research are separate gates on the animation loop. They suspend normal countdown and simulation advancement. A Web Worker already searching can continue during these overlays. Restarting or returning home invalidates outstanding planner work. The game uses a zero-based `state.wave` internally. The HUD displays `state.wave + 1` for the upcoming or active day, while the end screen reports completed days.

## State and map model

- `terrain`, `minor`, `protect` and `heat` store per-tile information indexed by tile ID. The board is 51×51 with 16 pixels per tile, giving an 816×816 logical canvas. Tile IDs use `y × GRID + x`. Live coordinates put tile centers at a half-tile offset.
- Defense arrays use `[x, y, type, directionOrFootprint, hp, paid, buildLeft, aimX, aimY, damageLevel, speedLevel, shieldHp, gateOpen]`. Optional fields are read through helpers. The 2×2 Research center stores its origin and derives covered tiles from its size.
- `spawns` and `weather` are parallel timelines. Terrain generation ranks noise fields for elevation, temperature and moisture, cuts meandering rivers with bridges, places resources with spacing rules and smooths biome patches. The generator normally validates that a spawn can reach its supplies and has survivable access to at least three border sides.
- `withWeather()` temporarily applies the current forecast and restores the prior context when the callback exits. Drought temporarily changes a tile and the water list. Fog swaps in a reduced footprint table. Gate changes invalidate water and walking connectivity through the map’s epoch mechanism.
- `state.plan` and `state.candidates` hold the selected paths and practice candidates. `state.lastPlan` holds the previous route when available. `state.rt` contains the active incursion, including units, shots, patrol actors, charges, route reveals and bounty accounting.

## Live simulation and presentation

`game.js` clamps large frame deltas, applies the current speed multiplier, and divides each frame into incursion substeps of at most 1/30 simulated second. Each substep moves units on their locked paths, updates enemy healing, fires defenses, advances rangers and boats, updates cameras and drones, and resolves projectiles. Forest misses use a seeded random sequence inside the incursion. The engine credits escapes immediately and sets a 600-second simulation guard. `realtimeResult()` produces unit outcomes and defense HP for `finishWave()`, which settles structures, economy, research, the player model and adaptation.

The map renderer combines baked terrain, protected zones, spawn and route overlays, defenses and actors, aiming guides, weather, enemies and effects. It refreshes HUD information less often during animation than it redraws the canvas. The camera controls viewport scrolling and zoom independently of map coordinates. The shop and Inspect interface call the same engine actions used by the game controllers.

The home scene renders a 600×338 pixel buffer into a 1200×676 canvas. It blends daylight, sunset, night and a Blood Moon sequence. Difficulty-card hover or focus previews a sky mode. Scene clicks can create river ripples, disturb bats or trigger scripted reactions from the drone, vehicle and poachers. The reserve backdrop behind the game has its own animation loop and pauses when the game view or browser tab is hidden. Reduced-motion settings limit these ambient animations. These visual scenes have their own state outside the incursion simulation.

Sounds are synthesized in the browser. Effects also handle weather and boss banners, construction and damage feedback, wildlife visuals, coin animations, and end-of-day stats such as the patrol with the most takedowns.
