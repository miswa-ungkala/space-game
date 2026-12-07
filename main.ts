// Lumen Drift — hand-in program (Node 22, standard library only).
// A survey game about charting the Dark Reach, where your lamp IS your
// fuel: thrust and scans burn lumen, starlight motes refill it, and seven
// sites wait in the dark. This program copies game/ and screenshots/
// beside it to /output and writes /output/dossier.json with the vendored
// make.fun library, as the kit asks.
//
// Pre-flight guard (the entry's own check, before buildDossier runs):
// the game page, the vendor library and at least one screenshot must be
// present, or the program refuses loudly instead of handing in a broken
// entry. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync, readdirSync, lstatSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// --- pre-flight: the entry must be complete before it is handed in ------
const problems: string[] = [];
const gameDir = join(here, 'game');
const shotsDir = join(here, 'screenshots');
if (!existsSync(join(gameDir, 'index.html'))) {
  problems.push('game/index.html is missing — the page a browser opens');
}
if (!existsSync(join(here, 'vendor', 'makefun-game.ts'))) {
  problems.push('vendor/makefun-game.ts is missing — the kit library, unchanged');
}
if (!existsSync(shotsDir)) {
  problems.push('screenshots/ is missing — the cover is the first file by name');
} else {
  const shots = readdirSync(shotsDir)
    .filter((n) => !n.startsWith('.') && lstatSync(join(shotsDir, n)).isFile())
    .sort();
  if (shots.length < 3 || shots.length > 4) {
    problems.push(`screenshots/ holds ${shots.length} images (needs 3 or 4)`);
  }
  for (const name of shots) {
    if (lstatSync(join(shotsDir, name)).size > 262144) {
      problems.push(`screenshots/${name} is over 256 KiB`);
    }
  }
}
if (problems.length > 0) {
  console.error('main.ts (Lumen Drift): refusing to hand in — pre-flight failed:');
  for (const p of problems) console.error(`  - ${p}`);
  process.exitCode = 1;
  process.exit(1);
}

// --- hand in: copy the game + shots, then write the dossier -------------
mkdirSync(out, { recursive: true });
cpSync(gameDir, join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (from the kit): text 160 KiB, at most 4 shots at
// 256 KiB, game/ at most 993 files / 48 MiB, paths at most 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('main.ts (Lumen Drift): dossier written to ' + join(out, 'dossier.json'));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts (Lumen Drift): no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
