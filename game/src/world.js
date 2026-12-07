// Lumen Drift — the sector itself. Pure from the seed: createWorld(seed)
// always builds the same Dark Reach, so a run can be replayed exactly.
import { CONFIG, SITES, HOME_BEACON, STAR } from './config.js';
import { makeRng } from './random.js';

export function createWorld(seed) {
  const rng = makeRng(seed);
  const sites = SITES.map((s) => ({
    ...s,
    charted: false,
    revealed: !s.hidden,
    // a few decorative craters / surface marks, seeded
    marks: Array.from({ length: 7 }, () => ({
      a: rng.angle(),
      r: rng.range(0.15, 0.8),
      size: rng.range(3, 9),
    })),
  }));

  // Starfield: three parallax layers, seeded so the sky never changes.
  const stars = [];
  for (let layer = 0; layer < 3; layer++) {
    const count = [150, 90, 45][layer];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: rng.range(0, CONFIG.worldWidth),
        y: rng.range(0, CONFIG.worldHeight),
        layer,
        size: rng.range(0.6, 1.8 + layer * 0.5),
        tw: rng.range(0, Math.PI * 2),
      });
    }
  }

  // Nebula blobs: big soft colour fields, seeded.
  const nebulae = Array.from({ length: 9 }, () => ({
    x: rng.range(0, CONFIG.worldWidth),
    y: rng.range(0, CONFIG.worldHeight),
    r: rng.range(220, 420),
    color: rng.pick(['#1c2a5e', '#3d1c5e', '#0e3a44', '#4d1c33']),
    alpha: rng.range(0.10, 0.2),
  }));

  // Asteroid fields: drifting rocks with a slow tumble.
  const asteroids = [];
  for (const field of CONFIG.asteroidFields) {
    for (let i = 0; i < field.rocks; i++) {
      const a = rng.angle();
      const d = rng.range(20, field.radius);
      asteroids.push({
        x: field.x + Math.cos(a) * d,
        y: field.y + Math.sin(a) * d,
        radius: rng.range(9, 22),
        vx: rng.range(-6, 6),
        vy: rng.range(-6, 6),
        rot: rng.angle(),
        spin: rng.range(-0.4, 0.4),
        shade: rng.range(0.35, 0.6),
      });
    }
  }

  // Starlight motes: the only way to refill lumen out in the dark.
  const motes = [];
  for (let i = 0; i < CONFIG.moteCount; i++) {
    motes.push(spawnMote(rng));
  }

  // Void wraiths: they drift toward your lamp when it burns bright.
  const wraiths = [];
  for (let i = 0; i < CONFIG.wraithCount; i++) {
    wraiths.push({
      x: [1420, 820][i],
      y: [620, 1120][i],
      vx: 0, vy: 0,
      radius: 22,
      stun: 0,
      phase: rng.range(0, Math.PI * 2),
    });
  }

  return {
    seed,
    sites,
    stars,
    nebulae,
    asteroids,
    motes,
    wraiths,
    // Ship starts docked at the home beacon, lamp full.
    ship: {
      x: HOME_BEACON.x + 70, y: HOME_BEACON.y,
      vx: 0, vy: 0, angle: 0,
      lumen: CONFIG.lumenStart,
      lumenMax: CONFIG.lumenMax,
      hull: CONFIG.hullStart,
      salvage: 0,
      invulnerable: 0,
      thrusting: false,
    },
    scan: { radius: CONFIG.scanRadius, cooldown: 0, pulse: 0, px: 0, py: 0 },
    chart: { siteId: null, progress: 0 }, // channeling a chart
    selectedSiteId: 'ember',
    autopilot: false,
    log: [
      { sol: 1, text: 'SOL 01 — Departed Beacon Kestrel. Chart all 7 sites, then come home.' },
      { sol: 1, text: 'TIP — Your lamp IS your fuel. Thrust and scans burn lumen; motes refill it.' },
    ],
    sol: 1,
    clockSec: 0, // seconds into the mission
    chartedCount: 0,
    motesCollected: 0,
    scansFired: 0,
    discoveries: 0,
    time: 0,
    moteTimer: 0,
    flare: 0, // 0..1 flare warning build-up
    flareActive: false,
    flareTimer: 14, // seconds until the first flare
    status: 'playing', // playing | won | lost | adrift
    endReason: '',
    stats: { distance: 0 },
  };
}

function spawnMote(rng) {
  // Keep motes out of the flare zone and off the sites' centres.
  for (let tries = 0; tries < 20; tries++) {
    const x = rng.range(120, CONFIG.worldWidth - 120);
    const y = rng.range(120, CONFIG.worldHeight - 120);
    const dx = x - STAR.x;
    const dy = y - STAR.y;
    if (dx * dx + dy * dy < (CONFIG.flareRadius + 120) ** 2) continue;
    return { x, y, phase: rng.range(0, Math.PI * 2), taken: false };
  }
  return { x: 1200, y: 800, phase: 0, taken: false };
}

export function respawnMote(world, rng) {
  const mote = spawnMote(rng);
  world.motes.push(mote);
}

export function siteById(world, id) {
  return world.sites.find((s) => s.id === id);
}

export function visibleSites(world) {
  return world.sites.filter((s) => s.revealed);
}

export function addLog(world, text) {
  world.log.push({ sol: world.sol, text });
  if (world.log.length > 6) world.log.shift();
}

// Apply a site's discovery: chart it, apply its bonus, write the log.
export function chartSite(world, site) {
  if (site.charted) return false;
  site.charted = true;
  world.chartedCount++;
  world.discoveries++;
  const b = site.bonus || {};
  if (b.salvage) world.ship.salvage += b.salvage;
  if (b.hull) world.ship.hull = Math.min(CONFIG.hullMax, world.ship.hull + b.hull);
  if (b.lumenMax) {
    world.ship.lumenMax += b.lumenMax;
    world.ship.lumen += b.lumenMax;
  }
  if (b.scanRadius) world.scan.radius += b.scanRadius;
  if (b.reveal) {
    const hidden = siteById(world, b.reveal);
    if (hidden) hidden.revealed = true;
  }
  addLog(world, site.log);
  return true;
}
