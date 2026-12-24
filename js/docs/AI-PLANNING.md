# AI planning

[Documentation index](WAVE-BREAKER.md) · [Application architecture](APPLICATION-ARCHITECTURE.md)

## What the planner knows

When a build window opens, `Planner.lock()` extends the forecast through five days ahead, considers Hard counter picks for the current day and clones the planning inputs. These include terrain, resources, spawn and weather records, defenses, money, research, heat and the opponent model. A normal worker job uses that opening snapshot throughout the search. New defenses affect the live incursion, but the worker does not receive those changes. If planning falls back to the main thread, it reads live state when its scheduled callback runs.

The plan contains squad paths and optional start delays. It stays fixed during the simulated incursion. A newly finished fence can delay poachers along a locked path. A build can also alter combat or reveal route intel without triggering a fresh search.

## From map to route candidates

1. `dijkstra()` uses a binary min-heap and walks the four cardinal neighbors of each tile. It builds shortest-path maps under different threat weights. Mountains and river tiles block movement. Barriers, defensive coverage, historical takedowns and squad overlap add to the route cost.
2. `planChains()` searches between spawn, supply nodes and candidate exits, carrying remaining water and rations. It can chain multiple refills and chooses reachable perimeter tiles. Weather modifies drain, and drought removes one source from the active map. Resource survival in the path search is an estimate. Later scoring simulates individual units.
3. `routes()` assembles candidates from different exit sides and risk weights, caches useful intermediates and ranks feasible routes. `nextSquadRoute()` favors low overlap after the first three path steps. Alternative paths must normally cost no more than 130% of the cheapest base path by its path-cost measure. If no suitable alternative exists, squads can reuse a path.
4. `planOptions()` combines paths into squad plans. At the top of the tree it can test simultaneous entry, six-tick stagger intervals, or a ten-tick delay on the first squad behind a decoy on another exit side. One planning tick corresponds to 0.8 simulated seconds.

## Minimax and adaptation

The enemy is the maximizing player. It chooses a squad plan that maximizes expected wildlife loss. The defender is the minimizing player. Its modeled replies include affordable placements and the option to leave the defenses as they are. The current day contributes a blend of predicted leaks before and after a modeled reply because the live player acts with limited route information. Each further day is discounted by 0.5.

The planner learns from actual purchases. It tracks type frequencies, average purchase counts and a decaying placement heatmap around recent purchases. A separate takedown heatmap records where defenses have stopped poachers and decays by a factor of 0.6 per completed day. Before there is enough purchase history, the reply model starts with one purchase and a broad pool of defense types.

Two consecutive days with no escapes add one search level up to depth three. Hard already starts at depth three, so the boost lets the planner examine more root squad combinations. Losing at least the greater of two wildlife or 20% of the current maximum, rounded up, clears the boost. Hard also uses fence density, defense health and slow-firing tower ratios to consider Diggers, Saboteurs, Scouts or Rovers. Trait availability still depends on the day.

Alpha-beta prunes branches that cannot improve the current minimax result. At a fixed completed depth it preserves the minimax choice for the same candidate order. Since real planning is time-limited, pruning can change the deepest completed result. On day 1 for Easy and Normal, the game can compare the node count with pruning flipped when the selected depth finished and enough time remains.

## Worker execution and fallbacks

| Component | Responsibility |
| --- | --- |
| `planner.js` | Takes the snapshot, creates a Blob worker, checks readiness, sends plan jobs, receives results and invalidates canceled jobs on restart or return to the menu. |
| `ai-worker.js` | Implements the worker message handler. It accepts `init` and `plan`, resets per-job state and returns a signature, plan result or error. |
| `ai.js` | Produces routes, runs the tick-based evaluator, applies the opponent model and performs iterative deepening. `runPlan()` is the common entry point. |
| `ai-worker-bundle.js` | Generated inline copy of the shared AI sources and harness used when the page runs under `file://`. |

Over HTTP, the planner fetches the source scripts. Under `file://`, it uses the generated bundle and compares shared-code signatures to detect stale planning code. The nominal budget is 30 seconds. Depth one runs to completion so the search has a result to keep. Deeper searches use the remaining time and keep the deepest completed result. Worker initialization or execution failure falls back to main-thread planning, which can pause the UI. A watchdog fires after the budget plus 15 seconds and requests a quick depth-one fallback if the worker stalls.

The tick-based evaluator, `simulateWave()`, estimates route outcomes for other candidate plans. `realtime.js` runs the match the player sees, with continuous movement, moving rangers and boats, shot travel, and other timing effects. Exact casualty counts and patrol performance can differ from the estimate.
