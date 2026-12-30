# California Trail

A single-player browser game in the spirit of The Oregon Trail. No build step and no dependencies: open `index.html`.

| File | What is in it |
| --- | --- |
| `data.js` | Personas, companions, heirlooms, deeds (unlocks), prices, animals, fish, country, trails |
| `core.js` | Rules: the daily simulation, sickness, rivers, scoring, profile |
| `events.js` | Trail events and their choices |
| `hunt.js` | Rifle engine: hunting, wolves at night, shooting matches |
| `fish.js` | Fishing |
| `paint.js` | Drawing engine: sculpted sprites, plants, mountains, ground, sky |
| `figures.js` | Animals, people, wagon, portraits |
| `land.js` | Landmarks and forts |
| `art.js` | The trail scene, weather, light, sound |
| `game.js` | Screens, flow, saving |

Saves live in `localStorage`, plus a private cloud copy when it runs as a claude.ai artifact.

Water: `WATER` and `LAND` in `data.js` set quality, sickness, how often the road passes water, and fuel. `sourceAt()`, `fillKegs()` and `day()` in `core.js` apply them.

Grass: `localGrass()`, `HABIT`, `HERD` and `oxDrain()` in `core.js`. Camp choice: `campDue()`, `campOptions()` and `chooseCamp()`. People coming and going: `JOINERS` and `LEAVERS` in `data.js`, `folk()`, `join()` and `part()` in `core.js`.

Party types: `KINDS`, `WOMEN` (share of women among strangers, by year) and `HOMES` in `data.js`; `familyPool()`, `partnerPool()`, `grieve()` and `splitOff()` in `core.js`. `S.kind` is `family`, `company`, or `mixed` for older saves. `S.era` is the "true to the year" setting.

Guidebooks: `GUIDES` in `data.js` (price, error rates, which legs they cover). `believed()` in `core.js` gives what the party thinks about a leg, right or wrong; screens should show that and not the true numbers.

Big rivers: `swift` and `line` on a node's `river`; `swimStock()` in `core.js`. Rifles: `S.loaded` and `gunRisk()` in `events.js`. Diet: `S.fresh` (0 to 100), `S.fruit` and `gatherGreens()` in `core.js`.

**Common changes.** Difficulty: `PACE`, `RATION` and `day()` in `core.js`, `AILS` in `data.js`. Rifle feel: `sway`, `relTime`, `drop` and `drift` in `hunt.js`. New event: add an entry to `EVENTS`. New trail: add an entry to `TRAILS`; stops are linked by `next`.
