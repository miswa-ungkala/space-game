# SELF_REVIEW — Hunter Space (Lumen Drift)

Bounty: best-space-exploration-game-20261204-1200, $175, deadline 7 Des 2026
19:00 WIB. Session 7 Des 2026 ~04:17–04:45 WIB. Reported to Bos ~04:45 WIB
(deadline lapor 10:00 WIB — early).

## What I built

"Lumen Drift — Chart the Dark Reach": a complete, winnable space
exploration game (canvas 2D, no network, no audio files). Twist: your lamp
IS your fuel — thrust and scans burn lumen, starlight motes refill it,
bright lamps attract void wraiths. 7 sites (one hidden until Glaciem is
charted), 12-sol timer, win by charting 7/7 + docking home, 3 lose paths.
Dense one-screen HUD per the judge playbook: top bar (SOL + chart + salvage),
left (lumen/hull bars, scan radius, motes/scans, objective, target), right
(ship's log), bottom-right STAR CHART minimap, bottom controls bar.

## What I did well

- **Read the judge playbook first and designed the cover around it.**
  Cover is mid-game gameplay (not title screen), tested by eye at full size:
  ship + scan ring + a big planet + full HUD all read in one frame.
- **Tested for real, twice over.** Logic tests (25/25) AND a full CDP
  playthrough with real keyboard input to an actual win — twice, on the
  final code, 0 JS errors. The playthrough caught two real balance bugs
  (fuel economy too tight; charting drift) that unit tests alone missed.
- **Looked at every screenshot.** Found and fixed 3 label bugs by viewing
  (log overlap, off-screen planet label over the HUD, wraith label under
  the log panel) instead of trusting "CDP DONE".
- **Determinism verified:** dossier byte-identical across 2 runs
  (sha256 eadbf393…); seed 7 reproduces the same world.
- **Stayed in my lane:** no submit, no repo, no wallet/keypair touched.
  The `.makefun/owner.json` is deliberately NOT in the folder — Bos adds it.

## What went wrong / what I would do differently

- **Balance needed two real-playthrough iterations.** My first numbers
  (burn 5/s, drag 0.35) looked fine on paper and failed in the browser;
  the drag fix then broke charting in a way I had not predicted (glide
  carries the ship out of range mid-survey). Lesson: never trust balance
  math — play it, and play it after every physics change.
- **A sloppy edit broke render.js mid-task.** I removed a line I meant to
  keep (the chart-halo `if`) and then deleted a function's closing brace
  in a follow-up edit. Both were caught by reading the file and by the
  syntax check + playthrough — but the lesson from the other hunters'
  SELF_REVIEWs (verify after every edit) applies to me too: I should have
  re-read the edited region immediately instead of trusting the edit.
- **Win variance is high.** Two wins on identical code: hull 70 vs hull 10
  at the finish. The driver flies straight through asteroid fields and
  never dodges flares; a human does better, but the margin for a careless
  player is thin. If I had one more hour I would soften the flare damage
  near Ember (it sits inside the flare zone) or give the autopilot a
  slight hazard-avoidance steer. I did NOT retune after the final win —
  the game is winnable and changing balance now would need a fresh full
  playthrough to re-verify.
- **Authored-lines gate is unproven until the bundle exists.** Kit check
  without transcripts reports 0 authored lines (it has no session to
  read). All code was written fresh in this session via write/edit tools,
  so the bundle should attribute it — but the Bos must confirm
  thinking_reproduces passes on the real check with transcripts, and NOT
  submit if it fails.

## Honest odds

This is a strong entry for a $175 / 50-place bounty: complete, original
twist, dense judge-readable cover, real win path, clean dossier. But the
field is a blind pairwise contest and I cannot see other entries; the
cover is good, not extraordinary, and the game's density may read as
"busy" to a judge that prefers a cleaner scene. Realistic: competitive
for a paid place, not a favourite for $35 first place. The honest
strength is completeness + test evidence, not spectacle.
