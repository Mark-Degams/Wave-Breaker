# Patrols and progression

[Documentation index](WAVE-BREAKER.md) · [Player guide](PLAYER-GUIDE.md)

## Shop catalog

Prices and build times below are the base values from `config.js`. Times are in simulated seconds. Health is the structure’s maximum HP. Range figures are in tiles before weather adjustments.

| Tab | Item | Cost | Build | HP | Behavior |
| --- | --- | ---: | ---: | ---: | --- |
| Towers | Patrol post | $20 | 12 s | 60 | Two rangers roam reachable ground within four tiles and engage poachers at close range. |
| Towers | Lookout | $35 | 18 s | 80 | Rapid ranged fire with an 8-tile reach and 2-tile blind zone. On a mountain the reach is about 11 tiles with a 3-tile blind zone. |
| Towers | Net launcher | $35 | 24 s | 70 | Aim a 2-tile targeting zone within 10 tiles. Slow projectiles deal splash damage around their landing point. |
| Towers | Surveillance drone | $35 | 30 s | 50 | The drone moves out, establishes a two-second lock and delivers a heavy strike. |
| Towers | Tranquilizer turret | $26 | 16 s | 60 | Fires a piercing dart along a nine-tile line. A hit halves movement speed for 2.5 seconds. |
| Towers | Marker gun | $28 | 16 s | 50 | Low damage, seven-tile range. Marked poachers take 50% more damage for four seconds. |
| Towers | Patrol dock | $40 | 20 s | 60 | Riverbank placement. Its boat navigates connected water within ten tiles and has two guns for enemies near the shore. |
| Support | Ranger station | $32 | 16 s | 60 | Two crews walk to reachable damaged defenses within an eight-tile work area and repair them. |
| Support | Floodlight | $16 | 14 s | 50 | Four-tile circle or directional eight-tile beam. Removes forest concealment in its footprint. |
| Support | Sandbag shield | $16 | Immediate | 100 shield HP | Fits to an existing patrol or support structure. Absorbs damage before structural HP. A top-up costs a share of the price. Fences, drawbridges and traps cannot be shielded. |
| Support | Radio mast | $30 | 14 s | 30 | A built mast gives defenses within five tiles a 20% firing-rate bonus. Multiple masts do not stack. |
| Support | Camera trap | $18 | 8 s | 25 | Five-tile circle or narrow 11-tile beam. Reveals four path steps behind and eight ahead of a spotted poacher, plus the next drop-off region while a camera stands. |
| Barriers | Fence line | $5 | 8 s | 150 | Delays poachers until cut through. Can be placed on a bridge. |
| Barriers | Net trap | $8 | 6 s | 1 | Single-use trap. Slows the triggering unit and up to two nearby units to one-quarter speed for four seconds. |
| Barriers | Spike trap | $12 | 10 s | 60 | Deals base 12 damage on entry and loses half the effective HP damage it dealt. Ranger crews can repair it if they can reach it. |
| Barriers | Drawbridge | $22 | 10 s | 200 | Bridge tile required. Closed, it blocks rangers and boats and stalls most poachers. Open, it lets them through. A broken gate blocks river passage for boats. |
| Specials | Wildlife nursery | $50 | 24 s | 45 | Up to two. Each surviving built nursery contributes a day to a shared tally. Every three nursery-days restores one wildlife, up to the maximum. |
| Specials | Visitor center | $38 | 22 s | 40 | Adds $6 to the end-of-day income calculation for each built center that survives. |
| Specials | Research center | $55 | 26 s | 50 | One 2×2 lab. An available legal 2×2 snow site makes snow mandatory. If no such site exists, another legal 2×2 site is allowed. |

The shield is applied directly by the placement action. Its config includes a four-second build value, but that action applies the shield immediately. Nursery card text describes separate progress, while the live settlement code pools nursery-days. The research overlay also mentions the Support tab, while the Research center is listed under Specials.

## Construction, funding and repairs

- Most purchases cost 12% more of the base price per owned item of the same type before discounts and rounding. Wall and trap items use their flat base price. Each item’s **Inspect** card shows its current health and relevant management actions.
- Funding at the end of day `D` starts with base difficulty income plus `2 × (D − 1)` and completed, surviving visitor centers. **Visitor programs** boosts the centers’ contribution, then **Conservation grants** multiplies the subtotal. Patrol and damage-trap takedowns pay a separate $1 immediately on Easy and Normal.
- Canceling an unfinished build returns its recorded paid amount. Selling a finished defense returns 50% of the recorded investment by default, rounded down. Eligible patrol upgrade and shield spending is included in that investment.
- Paid repairs restore structural HP for a fee proportional to missing health. The fee is up to half the item’s base price, rounded up. Ranger stations can repair reachable targets for free during both preparation and the day. Surviving damage carries over.
- Built defenses can aim, rotate or change supported modes during the day. Use Inspect between incursions for paid repairs, selling, and patrol upgrades. Destroyed defenses are removed at settlement.

## Patrol upgrades

Patrol posts, lookouts, net launchers, surveillance drones and patrol docks have separate **Damage** and **Speed** tracks. Each starts at level 1 and caps at level 8. Every purchased level adds 22% of base damage or 15% of base firing rate to its track. After four and nine total purchases across the two tracks, the upgrade system adds attacker capacity. The live simulation implements the additional capacity by defense type, such as extra rangers, drones or simultaneous shots.

The current purchase price is rounded from `base price × 0.4 × (1 + 0.35 × (current track level − 1))`. The tree lists **Efficient upgrades**, but the current patrol upgrade cost calculation does not apply its research modifier.

## Research

Open the lab during a build window. The panel pauses the game clock. Starting a project takes a free bench and requires its prerequisites. Projects use days of progress. Every completed incursion with a built, surviving lab contributes progress to each active project. If the lab is lost, progress waits until a replacement survives a day. Canceling a project loses its accumulated progress. Completed levels and lab upgrade levels are held in match state.

| Branch | Project | Prerequisite | Benefit per level | Days required by level |
| --- | --- | --- | --- | --- |
| Construction | Rapid construction | — | 15% less base build time, with a 2-second minimum | 3, 4, 6 |
| Construction | Extended prep | Rapid construction 1 | +6 seconds to subsequent prep windows | 3, 5, 7 |
| Economy | Conservation grants | — | +8% daily income multiplier | 3, 4, 5, 6, 8, 10 |
| Economy | Bulk supplies | Conservation grants 1 | 5% less eligible purchase cost | 4, 5, 6, 8 |
| Economy | Visitor programs | Conservation grants 2 | +25% visitor-center income | 4, 5, 7, 9 |
| Economy | Salvage | Bulk supplies 1 | +10 percentage points of finished sale refund, capped at 100% | 3, 4, 6, 9, 20 |
| Support | Field repairs | — | +30% station repair rate | 3, 4, 5, 7 |
| Support | Quick crews | Field repairs 1 | +30% station crew movement speed | 3, 4, 6 |
| Support | Habitat recovery | Field repairs 2 | +1 current and maximum wildlife | 4, 5, 7, 9 |
| Defense | Ranger training | — | +6% global defense damage multiplier | 4, 5, 6, 8, 10 |
| Defense | Sharpshooting | Ranger training 1 | +6% global firing-rate multiplier | 4, 5, 6, 8, 10 |
| Defense | Efficient upgrades | Ranger training 1 | Advertised 6% patrol upgrade discount, currently unapplied | 3, 4, 6, 8, 10 |

The lab starts with one bench and one unit of progress per completed day. **Throughput** adds 0.5 units per day per level and costs $60, $100 and $150. **Extra bench** adds one simultaneous project per level and costs $90 and $150.
