# Wave Breaker

**Wave Breaker — Wildlife Security** is a single-player browser tower defense game by Rey Mark Degamo (CSC171-CS3). You defend a procedurally generated wildlife reserve against poachers who choose their own routes, travel in squads, and adjust to your defenses.

A match is endless. Each day brings another incursion across the 51×51 reserve. Every border tile is a potential exit. Your run ends when wildlife reaches zero.

## Documentation

| Guide | What it covers |
| --- | --- |
| [Setup and maintenance](SETUP-AND-MAINTENANCE.md) | Folder layout, offline and local HTTP launch, worker rebuilds, storage and troubleshooting |
| [Player guide](PLAYER-GUIDE.md) | Day flow, controls, difficulty, terrain, resources, weather and enemy types |
| [Patrols and progression](PATROLS-AND-PROGRESSION.md) | All 19 shop items, construction, funding, damage, upgrades and research |
| [AI planning](AI-PLANNING.md) | Route generation, meters, squads, minimax, adaptation and the Web Worker |
| [Application architecture](APPLICATION-ARCHITECTURE.md) | Source file map, state and lifecycle, live simulation, rendering and effects |

For a first match, follow the setup guide, open the game, click **Play**, and choose a difficulty. The **Show AI route** option on the home screen can help you learn how the reserve affects the AI’s path.

These guides describe the supplied source. The home screen footer still says “Protect the reserve across 10 days,” although the game continues after day 10. Other interface text that differs from the implementation is called out where it affects play.
