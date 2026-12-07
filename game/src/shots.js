// Lumen Drift — screenshot staging. ?shot=cover|scan|discovery|win puts the
// game into a real, deterministic state (the same code paths a player
// reaches) and sets window.__shotReady when the frame is ready to capture.
// These are renders of the game's own code, never composites.
import { CONFIG } from './config.js';
import { chartSite, siteById, addLog } from './world.js';

export function applyShot(world, shot, rng) {
  const ship = world.ship;
  const place = (siteId, dist, angle) => {
    const s = siteById(world, siteId);
    ship.x = s.x + Math.cos(angle) * (s.radius + dist);
    ship.y = s.y + Math.sin(angle) * (s.radius + dist);
    ship.vx = 0;
    ship.vy = 0;
    ship.angle = Math.atan2(s.y - ship.y, s.x - ship.x);
    return s;
  };

  if (shot === 'cover') {
    // Mid-game, at its most complete: two sites charted, a scan ping
    // answering, the log full, the lamp bright, Verdant big in frame.
    // Clock first: log entries take the sol they are written on.
    world.clockSec = 3 * CONFIG.solSeconds + 7; // SOL 04
    world.sol = 4;
    const ember = siteById(world, 'ember');
    const glaciem = siteById(world, 'glaciem');
    chartSite(world, ember);
    chartSite(world, glaciem); // reveals The Maw too
    place('verdant', 190, Math.PI * 0.85);
    ship.angle = -0.5;
    ship.vx = 40;
    ship.vy = -18;
    ship.thrusting = true;
    ship.lumen = 82;
    ship.hull = 88;
    ship.salvage = 45;
    world.scansFired = 3;
    world.motesCollected = 5;
    world.scan.pulse = 0.55;
    world.scan.px = ship.x;
    world.scan.py = ship.y;
    world.selectedSiteId = 'verdant';
    addLog(world, 'Verdant: spore bloom harvested. Hull patched +40.');
  } else if (shot === 'scan') {
    // The scan answers: pulse mid-flight by the ringed giant, a wraith
    // thrown back, log showing the sweep.
    world.clockSec = 5 * CONFIG.solSeconds + 4; // SOL 06
    world.sol = 6;
    place('halcyon', 260, Math.PI * 0.9);
    ship.angle = 0.3;
    ship.lumen = 64;
    ship.hull = 92;
    ship.salvage = 30;
    world.chartedCount = 0;
    chartSite(world, siteById(world, 'ember'));
    world.scansFired = 1;
    world.scan.pulse = 0.7;
    world.scan.px = ship.x;
    world.scan.py = ship.y;
    world.wraiths[0].x = ship.x + 320;
    world.wraiths[0].y = ship.y - 120;
    world.wraiths[0].stun = 2;
    world.selectedSiteId = 'halcyon';
    addLog(world, 'Scan ping — 430 m sweep. 1/7 sites charted.');
    addLog(world, 'A wraith brushed the hull — scan to push them back.');
  } else if (shot === 'discovery') {
    // The moment a discovery lands: charting the derelict, ring at 70%.
    world.clockSec = 7 * CONFIG.solSeconds + 11; // SOL 08
    world.sol = 8;
    const s = place('meridian', 60, Math.PI);
    ship.angle = 0;
    ship.lumen = 71;
    ship.hull = 76;
    ship.salvage = 55;
    chartSite(world, siteById(world, 'ember'));
    chartSite(world, siteById(world, 'glaciem'));
    chartSite(world, siteById(world, 'verdant'));
    world.chart.siteId = 'meridian';
    world.chart.progress = 0.7;
    world.selectedSiteId = 'meridian';
    addLog(world, 'Verdant: spore bloom harvested. Hull patched +40.');
    addLog(world, 'Charting SS MERIDIAN… hold E to finish the survey.');
  } else if (shot === 'win') {
    // The finish: seven of seven, docked at Beacon Kestrel.
    world.clockSec = 9 * CONFIG.solSeconds + 6; // SOL 10
    world.sol = 10;
    for (const s of world.sites) {
      if (!s.revealed && s.id === 'maw') s.revealed = true;
      if (!s.charted) chartSite(world, s);
    }
    ship.x = 210 + 60;
    ship.y = 800;
    ship.vx = 0;
    ship.vy = 0;
    ship.angle = Math.PI;
    ship.lumen = 58;
    ship.hull = 84;
    ship.salvage = 140;
    world.motesCollected = 11;
    world.scansFired = 9;
    world.stats.distance = 18400;
    world.status = 'won';
    world.endReason = 'SECTOR CHARTED — all seven sites logged. The Kestrel comes home.';
    addLog(world, 'The Maw: the Signal heard at last. Seven of seven charted.');
    addLog(world, 'ALL SITES CHARTED — return to Beacon Kestrel and dock.');
  }
}
