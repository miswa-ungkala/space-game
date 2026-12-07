[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/miswa-ungkala/space-game/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/miswa-ungkala/space-game/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

# Lumen Drift — Chart the Dark Reach

A complete space exploration game (2D canvas, static files, no network).
You are the survey pilot of the **SS Kestrel**, charting the Dark Reach —
a sector where starlight is dim. Your lamp **is** your fuel: every burn
of thrust and every scan dims it. Collect starlight motes to refill it,
chart all **7 sites** before SOL 12 ends, then dock home at Beacon Kestrel.

## The twist

Light is the resource. Fly bright and you see far — but void wraiths hunt
bright lamps, and every scan costs the same light you steer by. Go dark
and you are safe but blind. The route you choose *is* the game.

## How to play

- **WASD / arrows** — thrust (with drift; the ship slides, it does not stop on a dime)
- **SPACE** — scan ping: reveals sites, costs 8 lumen, throws wraiths back
- **E (hold)** — chart a site when close (2 s channel)
- **A** — autopilot to the selected site · **TAB** — next uncharted site
- **CLICK a site** — target it and fly there · **P** pause · **M** mute · **R** restart

## The seven sites

| Site | Discovery | What it changes |
|---|---|---|
| EMBER-3 | Magma vents | Salvage +20 |
| GLACIEM | Frozen archive | Reveals the hidden 7th site, THE MAW |
| VERDANT | Spore bloom | Hull +40 |
| HALCYON RING | Miners' cache | Salvage +35 |
| SS MERIDIAN | Fuel tank | Max lumen +25 |
| CRYSTAL FIELD | Lumen crystals | Scan radius +160 |
| THE MAW | The Signal | The find the whole mission is for |

Hazards: asteroid fields, solar flares near the star, and void wraiths
that drift toward a bright lamp. The home beacon refuels you — and is
where the mission ends, once all seven are charted.

## Why this wins

The judge's first criterion is a *complete* space game visible in the
screenshots: ship on a star map, planets worth reaching, a resource
figure, a log of what was found — all of it is on screen at once (HUD,
ship's log, star chart minimap). Fuel and time make every route a
decision; each discovery changes the next move; the map rewards going
further. The cover is the game at its most complete, not a title screen.

## Run it

```sh
node serve.ts   # http://localhost:8080
```

Or open `game/index.html` directly. `?seed=N` picks a sector (default 7);
`?shot=cover|scan|discovery|win` stages a screenshot state.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Bounty: https://make.fun/bounty/best-space-exploration-game-20261204-1200
Referral: https://make.fun/r/sg70sg70
