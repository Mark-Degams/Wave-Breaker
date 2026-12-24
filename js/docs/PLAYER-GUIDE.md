# Player guide

[Documentation index](WAVE-BREAKER.md) · [Patrols and progression](PATROLS-AND-PROGRESSION.md)

## How a match works

1. Click **Play** and choose Easy, Normal or Hard. **Alpha-beta** is on by default. **Show AI route** is an optional practice overlay.
2. Day 1 opens with 60 seconds to build. The green box marks the current 4×4 drop-off region. The dashed area around it marks the no-build margin. Select a defense in the shop and click the map or drag the shop card to a legal tile.
3. The AI starts planning as the build window opens. Once the plan is ready, **Start** can skip the remaining countdown and fast-forward construction and ranger-station repairs by that amount. The day starts automatically once both the timer and planning are done.
4. Units travel in real time. You can keep placing defenses, and finished defenses take effect as they complete. Paid repairs, sales and patrol upgrades are available during preparation. Existing ranger crews can still repair during an incursion.
5. When the incursion finishes, the game pays daily income, removes destroyed defenses, advances research and opens the next build window. After day 1 the base window is 30 seconds. Speed returns to 1× for the next day.
6. Each escape immediately costs wildlife. At zero wildlife the game ends and records completed days for the selected difficulty. Restart generates a new reserve.

On the map, the exact route is normally hidden. A built camera can reveal the next drop-off box, and an active camera reveals sections of the route when units pass through its footprint. The renderer can also show the previous route while the next plan is pending. In practice mode it shows the current locked paths and can show candidate paths between days.

## Difficulty

| Difficulty | Base AI depth | Wildlife | Starting funding | Base daily income | Patrol bounty | Squads | Porter armor | Saboteurs |
| --- | ---: | ---: | ---: | ---: | ---: | --- | ---: | --- |
| Easy | 1 | 15 | $160 | $45 | $1 | One | 0% | Disabled |
| Normal | 2 | 12 | $105 | $30 | $1 | Two from day 3 | 25% | From day 3 |
| Hard | 3 | 10 | $105 | $32 | $0 | Two from day 3, three from day 6 | 32.5% | From day 3 |

The difficulty adds a health-growth multiplier based on the zero-based day index, using 0.30, 0.45 or 0.60 per index step. Health gains a further compounding 6% factor for each day after day 10. Wave size starts at 10 and eventually caps at 30. Hard can also substitute counter units based on your defenses. Depth can increase temporarily after strong play. [AI planning](AI-PLANNING.md)

## Controls

| Action | Input |
| --- | --- |
| Pan the map | Drag with the mouse, use WASD or arrow keys |
| Zoom and recenter | Ctrl + scroll, pinch where supported, **+** / **−** or the map buttons. **Fit** resets the view and the target button centers the current drop-off. |
| Choose a shop tab or item | Click a tab or use Shift + its number. Number keys select an item by its position in the active tab. |
| Open or close the shop | **B** or **Shop** |
| Inspect terrain and defenses | **Space** selects Inspect and cancels aiming. Hover for tile details or click a defense for its management card. The shop card’s **!** opens item details. |
| Aim a net launcher | Place it, then click within its aiming range. Use **Aim** in Inspect or click an existing launcher with the same tool to retarget. |
| Rotate or change mode | **R** rotates a tranquilizer or a directional camera/floodlight. **C** switches a camera or floodlight between circle and beam and toggles a hovered drawbridge. The Inspect card offers corresponding controls. |
| Start early | **Enter** or **Start** when the plan is ready |
| Change speed | **Tab**, **X** or the speed button cycles 1×, 2× and 4×. Speed affects the countdown and live simulation. |
| Pause or resume | **M** or **P** toggles the menu. **Space** also resumes. Sound, volume, fullscreen and the map key are in the menu. |
| Toggle fullscreen | **F** or the menu switch |
| Open research | **T** or the HUD button while preparing with a Research center. **Esc** closes the panel. |

**Restart** and **Main menu** in the pause menu need a second click within 2.5 seconds. Restarting or returning to the menu discards the current run.

## Terrain and supplies

Poachers begin with 20 water and 22 rations each. Walking a tile drains both meters, with consumption scaled by the unit, terrain and weather. Cutting a barrier or sabotaging a defense also drains supplies while stationary. Refills apply before the game checks whether a meter has reached zero.

| Tile or region | Effect |
| --- | --- |
| Open ground | Standard movement and building rules |
| Desert / snow | Desert doubles water drain. Snow doubles ration drain. Snow is also preferred terrain for the Research center. |
| Mud | Doubles incoming damage to a poacher on the tile. The pause menu describes this as “2× detection.” |
| Forest | Eligible ranged hits have a 50% miss chance. Floodlights remove forest cover inside their footprint. |
| Mountain | Blocks land movement. A Lookout can build on it and gains reach and a larger blind zone. |
| River / bridge | Rivers block poachers. Bridge tiles normally let them cross and can hold barriers or traps. Drawbridge state also changes ranger and boat connectivity. |
| Waterhole / supply cache | Refills water or rations. A large waterhole reserves a 3×3 area. A cache reserves its own tile and four orthogonal neighbors. |
| Small spring / berry patch | Restores the corresponding meter on entry while daily charges remain. Each source gets 5–10 charges when generated and resets its charges for each incursion. The source tile and four orthogonal neighbors are protected from construction. |
| Drop-off area | The current 4×4 region plus a three-tile margin is reserved from new construction. The first region is near the map center and subsequent regions move gradually. |

## Weather

| Weather | In-game effect |
| --- | --- |
| Clear | Standard conditions. Day 1 is always clear. |
| Heat wave | 1.5× water drain |
| Cold snap | 1.5× ration drain |
| Fog | Most applicable range footprints shrink by 30%. Floodlights, radio masts and camera traps keep their normal reach. |
| Storm | Poachers move at 75% speed. The strongest eligible built attack defense at the start of the incursion is disabled. |
| Drought | One large waterhole dries up for the day. Its protected building area remains. |

## Poachers

The baseline movement speed is 1.25 tiles per simulated second. Each unit has its own health, armor, movement speed, supply drain and wildlife loss on escape.

| Unit | Role | Wildlife lost on escape |
| --- | --- | ---: |
| Poacher | Baseline unit | 1 |
| Scout | Twice baseline speed, half movement drain and low health. Appears from day 2. | 1 |
| Porter | Half speed, high health and difficulty-scaled armor. Appears from day 4. | 2 |
| Saboteur | Stops to damage a target along its route. Appears on Normal and Hard from day 3. | 1 |
| Rover | 1.5× speed and three-quarter movement drain. Appears from day 6. | 1 |
| Field medic | Heals nearby teammates. Eligible for later reinforcement slots once those slots become available. | 1 |
| Digger | Ignores fence-style blocking. Eligible for later reinforcement slots and Hard counter picks from day 10. | 1 |
| Kingpin | Heavy armor and high health. Appears on day 5 and every fifth day that lacks a Warlord. | 3 |
| Warlord | Stronger boss appearing every tenth day. | 4 |

Best-day records and audio preferences are local to the browser. A run in progress is held in memory.
