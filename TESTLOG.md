# TESTLOG — Lumen Drift (space exploration game)

Bounty: `best-space-exploration-game-20261204-1200` — "Make the best space
exploration game", $175, deadline 7 Des 2026 19:00 WIB (2026-12-07T12:00:00Z).
Entry folder: `~/workspace/makefun/space-game/`. Hunter session started
7 Des 2026 ~04:17 WIB, inside the competition window (opened 4 Des 12:00 UTC).

## Game — "Lumen Drift — Chart the Dark Reach"

Twist: **your lamp IS your fuel.** Thrust and scans burn lumen; starlight
motes refill it; flying bright lets you see far but void wraiths hunt bright
lamps; flying dark is safe but blind.

- 7 sites: EMBER-3, GLACIEM (reveals hidden 7th site THE MAW), VERDANT,
  HALCYON RING, SS MERIDIAN, CRYSTAL FIELD, THE MAW. Win: chart 7/7 then
  dock at Beacon Kestrel before SOL 12 ends (12 sol x 20 s = 240 s).
  Lose: hull 0 / time out / lumen 0 (adrift).
- Hazards: 2 asteroid fields, periodic solar flare near SOL, 2 void wraiths
  (scan pushes them back). Beacon refuels +25 lumen/s nearby.
- Controls: WASD/arrows thrust (drift), SPACE scan (8 lumen), hold E to
  chart (2 s, ship holds station), A autopilot to selected site, TAB next
  site, CLICK a site to target, P pause, M mute, R restart. `?seed=N`
  (default 7), `?shot=cover|scan|discovery|win` stages screenshots.
- Files (all written fresh this session, never copied): `game/index.html`,
  `game/src/random.js config.js world.js physics.js input.js audio.js
  render.js shots.js main.js`, `serve.ts`, `main.ts`, `README.md`,
  `LICENSE` (MIT), `vendor/makefun-game.ts` (kit, UNCHANGED,
  sha256 dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129).

## 1. Logic tests (Node 22) — 25 passed, 0 failed

```
node22/v22.21.1/bin/node ~/workspace/makefun/space-game-dev/test-space.mjs
25 passed, 0 failed
```

Covers: seed determinism, Maw hidden until Glaciem, chart hold-E 2 s,
lumen burn + scan cost 8 + wraith repel, mote refill, autopilot arrival +
auto-off, win path (7/7 + dock), 3 lose paths (hull 0 / time out /
lumen 0 = adrift), beacon refuel, speed cap + world bounds.

Balance history (found by real playthrough, not by guessing):
- First CDP playthrough: 6/7 charted, ADRIFT (lumen 0) SOL 3 — fuel economy
  too tight (burn 5/s + drag 0.35).
- Fix: thrustBurnPerSec 5 -> 2.5, shipDrag 0.35 -> 0.15, moteLumen 12 -> 15,
  moteCount 26 -> 30.
- Second playthrough: charting FAILED after Verdant — residual drift carried
  the ship out of chart range during the 2.6 s E hold (low drag = longer
  glide). Fix: while charting, thrusters hold station (velocity damped 3/s).
- Third playthrough (after both fixes): WON 7/7, SOL 3, lumen 72, hull 70.
- Fourth playthrough (after label fixes, final code): WON 7/7, SOL 4,
  lumen 86, hull 10 — same win, much lower hull. Variance is real: the
  driver flies straight lines through asteroid fields and never dodges
  flares/wraiths; a human steering around hazards does better. Noted
  honestly: the game is winnable but punishing for a careless route.

## 2. Full playthrough (Chrome headless via CDP, real keyboard)

```
node22/v22.21.1/bin/node ~/workspace/makefun/space-game-dev/cdp-play.mjs
after all sites: charted=7/7 sol=3 lumen=76 hull=80 salvage=138
final status: mode=end status=won charted=7/7 sol=4 lumen=86 hull=10 salvage=142
NO JS ERRORS
```

Chrome `/opt/meta-chromium/chrome` with `--hatch-webgl-allowed-domains-file`.
Driver: autopilot per site (A), hold E to chart, 1 scan, then autopilot
home + dock. Two full wins on the final code, 0 JS errors.

## 3. Screenshots — 4 x 1280x720 JPG, all <= 256 KiB, viewed by eye

```
node22/v22.21.1/bin/node ~/workspace/makefun/space-game-dev/cdp-shot.mjs \
  "file://.../game/index.html?seed=7&shot=<cover|scan|discovery|win>" \
  "screenshots/<n>-<shot>.jpg"
```

| file | bytes | sha256 |
| --- | --- | --- |
| 1-cover.jpg (gameplay mid-game) | 82.641 | d2ddf67c40b28fa616a65a3597754f8116e07833ba568d25549370283c166f23 |
| 2-scan.jpg (scan ping, Halcyon) | 80.218 | dc963cd72fe92444180b2f3e908520c64315f8cbf38759bc6fd571b36ffc2201 |
| 3-discovery.jpg (charting Meridian 70%) | 79.617 | 6b175085f7bcfd863679e6faafc9951a0d8db64330d46eb8a0576273833538ec |
| 4-win.jpg (SECTOR CHARTED end screen) | 69.087 | e737d3b37a6312cd4d29f8c980224b4e4b56aa9f86aa6cfe2b13d44d756e6828 |

Cover = gameplay (NOT title screen): ship + scan ring, Verdant big in
frame, HUD dense (lumen/hull bars, objective, target, ship's log, STAR
CHART minimap, controls bar). Viewed each shot: fixed 3 label bugs found
by looking — log lines overlapping (line-height return), "GLACIEM" label
bleeding over the SHIP SYSTEMS panel from off-screen, wraith label running
under the log panel. All fixed + re-shot + re-viewed.

## 4. Dossier — byte-identical across 2 runs

```
MAKEFUN_OUTPUT_DIR=/tmp/space-out1 node22/v22.21.1/bin/node main.ts
MAKEFUN_OUTPUT_DIR=/tmp/space-out2 node22/v22.21.1/bin/node main.ts
sha256 dossier.json (both): eadbf3934e18a290b8f50d9f01bf6b9aeca6cc7f57dc871ba1128dacf3150b45
dossier.json 481.636 bytes (cap 1,5 MiB). game/ 62.938 bytes (cap 48 MiB).
```

## 5. Kit check (smoke test, no bundle/repo yet)

```
MAKEFUN_OFFLINE=1 node cli/makefun.mjs check --kit . \
  --repo ~/workspace/makefun/space-game --worktree
4 passed, 1 failed, 15 skipped, 5 checked at submission
pass  competition_open, snapshot (19 files, 439.921 bytes), license_osi (MIT),
      entrypoint (main.ts -> node22)
fail  transcripts_present — EXPECTED: no bundle given yet; Bos makes the
      bundle (needs --session for this hunter session + main agent session)
      and re-runs check with --transcripts before submit.
at submission  repo_public, repo_owner, repo_created_after_open,
      commit_in_repo, duplicate_snapshot — Bos's step (repo + push +
      .makefun/owner.json + About).
note  authorship with no transcripts: 0 of 1602 counted lines — the gate
      cannot attribute anything without the bundle; all entry code was
      written fresh in this session (write/edit tools, no copies).
```

## Submit-readiness checklist (for Bos)

- [x] main.ts fresh + pre-flight guard (game page, vendor, 3-4 shots <=256 KiB)
- [x] vendor/makefun-game.ts unchanged (sha256 dc671875…)
- [x] README: 3 live badges (owner miswa-ungkala / repo space-game) + bounty
      link + referral sg70sg70
- [x] LICENSE MIT, SPDX identifier
- [x] .makefun/owner.json — NOT in folder yet: Bos adds it at repo time
      (wallet 8mgMrt75ANFmyZ8JhwqoLBMCCZpcfo3PTDeuPx3yWrMb)
- [x] Game plays to a win in a real browser, 0 JS errors, deterministic seed 7
- [x] Dossier byte-identical, 2 runs
- [ ] Bundle + check --transcripts + submit — BOS ONLY (hunter must not)
- [ ] Repo (create AFTER competition opened 4 Des — already open) + push +
      upload 4 JPG via browser web UI + About (website bounty + topics) — BOS
