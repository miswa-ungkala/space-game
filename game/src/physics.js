// Lumen Drift — physics + rules. One fixed-step function: stepWorld(world,
// input, dt, rng). No DOM, no wall clock — Node tests import this directly.
import { CONFIG, HOME_BEACON, STAR } from './config.js';
import { chartSite, siteById, addLog, respawnMote } from './world.js';

function dist2(ax, ay, bx, by) {
  const dx = ax - bx;
  const dy = ay - by;
  return dx * dx + dy * dy;
}

export function stepWorld(world, input, dt, rng) {
  const ship = world.ship;
  if (world.status !== 'playing') return;

  world.time += dt;
  world.clockSec += dt;
  world.sol = Math.min(CONFIG.solsTotal, 1 + Math.floor(world.clockSec / CONFIG.solSeconds));
  if (ship.invulnerable > 0) ship.invulnerable -= dt;
  if (world.scan.cooldown > 0) world.scan.cooldown -= dt;
  if (world.scan.pulse > 0) world.scan.pulse -= dt * 1.4;

  // --- mission clock: out of sols, the mission is over -------------------
  if (world.clockSec >= CONFIG.solsTotal * CONFIG.solSeconds) {
    world.status = 'lost';
    world.endReason = 'OUT OF TIME — the window closed with the sector uncharted.';
    return;
  }

  // --- steering: keyboard thrust, or autopilot toward the selected site --
  let tx = 0;
  let ty = 0;
  if (input.up) ty -= 1;
  if (input.down) ty += 1;
  if (input.left) tx -= 1;
  if (input.right) tx += 1;
  if (world.autopilot) {
    const target = siteById(world, world.selectedSiteId);
    if (target && target.revealed && !target.charted) {
      const dx = target.x - ship.x;
      const dy = target.y - ship.y;
      const d = Math.hypot(dx, dy);
      if (d > target.radius + 30) {
        // brake when close so we arrive slow instead of overshooting
        const want = Math.min(CONFIG.shipMaxSpeed, d * 0.9);
        const vx = (dx / d) * want;
        const vy = (dy / d) * want;
        tx = (vx - ship.vx) / CONFIG.shipAccel;
        ty = (vy - ship.vy) / CONFIG.shipAccel;
        const m = Math.hypot(tx, ty);
        if (m > 1) { tx /= m; ty /= m; }
      } else {
        tx = 0; ty = 0;
        world.autopilot = false;
        addLog(world, `Arrived at ${target.name}. Press E to chart it.`);
      }
    } else {
      world.autopilot = false;
    }
  }
  const mag = Math.hypot(tx, ty);
  if (mag > 0) {
    tx /= Math.max(1, mag);
    ty /= Math.max(1, mag);
    ship.vx += tx * CONFIG.shipAccel * dt;
    ship.vy += ty * CONFIG.shipAccel * dt;
    ship.angle = Math.atan2(ty, tx);
    ship.thrusting = true;
    ship.lumen = Math.max(0, ship.lumen - CONFIG.thrustBurnPerSec * dt);
  } else {
    ship.thrusting = false;
  }

  // Drag: the drift you can see. Speed cap keeps the ship controllable.
  const drag = Math.max(0, 1 - CONFIG.shipDrag * dt);
  ship.vx *= drag;
  ship.vy *= drag;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > CONFIG.shipMaxSpeed) {
    ship.vx = (ship.vx / speed) * CONFIG.shipMaxSpeed;
    ship.vy = (ship.vy / speed) * CONFIG.shipMaxSpeed;
  }
  const prevX = ship.x;
  const prevY = ship.y;
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  world.stats.distance += Math.hypot(ship.x - prevX, ship.y - prevY);

  // World bounds: soft bounce, the sector has an edge.
  if (ship.x < 30) { ship.x = 30; ship.vx = Math.abs(ship.vx) * 0.5; }
  if (ship.x > CONFIG.worldWidth - 30) { ship.x = CONFIG.worldWidth - 30; ship.vx = -Math.abs(ship.vx) * 0.5; }
  if (ship.y < 30) { ship.y = 30; ship.vy = Math.abs(ship.vy) * 0.5; }
  if (ship.y > CONFIG.worldHeight - 30) { ship.y = CONFIG.worldHeight - 30; ship.vy = -Math.abs(ship.vy) * 0.5; }

  // --- lumen: empty lamp means adrift ------------------------------------
  if (ship.lumen <= 0) {
    world.status = 'adrift';
    world.endReason = 'OUT OF LUMEN — the lamp is dark and the ship drifts cold.';
    return;
  }

  // --- home beacon: refuel + dock to finish ------------------------------
  const dBeacon = Math.hypot(ship.x - HOME_BEACON.x, ship.y - HOME_BEACON.y);
  if (dBeacon < HOME_BEACON.radius + 90) {
    ship.lumen = Math.min(ship.lumenMax, ship.lumen + CONFIG.beaconRefuelPerSec * dt);
    if (world.chartedCount >= CONFIG.sitesTotal && dBeacon < CONFIG.dockRange) {
      world.status = 'won';
      world.endReason = 'SECTOR CHARTED — all seven sites logged. The Kestrel comes home.';
      return;
    }
  }

  // --- scan pulse ---------------------------------------------------------
  if (input.scan && world.scan.cooldown <= 0 && ship.lumen > CONFIG.scanCost) {
    ship.lumen -= CONFIG.scanCost;
    world.scan.cooldown = CONFIG.scanCooldownSec;
    world.scan.pulse = 1;
    world.scan.px = ship.x;
    world.scan.py = ship.y;
    world.scansFired++;
    // A scan answers: it throws wraiths back and lights the sites it touches.
    for (const w of world.wraiths) {
      const d = Math.hypot(w.x - ship.x, w.y - ship.y);
      if (d < world.scan.radius + 60) {
        const push = CONFIG.wraithRepel;
        const ux = (w.x - ship.x) / (d || 1);
        const uy = (w.y - ship.y) / (d || 1);
        w.x += ux * push;
        w.y += uy * push;
        w.stun = 3;
      }
    }
    addLog(world, `Scan ping — ${world.scan.radius | 0} m sweep. ${world.chartedCount}/${CONFIG.sitesTotal} sites charted.`);
  }

  // --- charting: hold E near a site ---------------------------------------
  const near = nearestUnchartedSite(world);
  if (near && input.chart) {
    // Hold station while the survey runs: thrusters kill the drift, so a
    // ship that arrives fast does not slide out of chart range mid-survey.
    const damp = Math.max(0, 1 - 3 * dt);
    ship.vx *= damp;
    ship.vy *= damp;
    if (world.chart.siteId !== near.id) {
      world.chart.siteId = near.id;
      world.chart.progress = 0;
    }
    world.chart.progress += dt / CONFIG.chartTimeSec;
    if (world.chart.progress >= 1) {
      ship.lumen = Math.max(0, ship.lumen - CONFIG.chartCost);
      chartSite(world, near);
      world.chart.siteId = null;
      world.chart.progress = 0;
      if (world.chartedCount >= CONFIG.sitesTotal) {
        addLog(world, 'ALL SITES CHARTED — return to Beacon Kestrel and dock.');
      }
    }
  } else {
    world.chart.siteId = null;
    world.chart.progress = 0;
  }

  // --- asteroids: drift + tumble, collision hurts -------------------------
  for (const a of world.asteroids) {
    a.x += a.vx * dt;
    a.y += a.vy * dt;
    a.rot += a.spin * dt;
    if (a.x < 20 || a.x > CONFIG.worldWidth - 20) a.vx *= -1;
    if (a.y < 20 || a.y > CONFIG.worldHeight - 20) a.vy *= -1;
    if (ship.invulnerable <= 0) {
      const d = Math.hypot(ship.x - a.x, ship.y - a.y);
      if (d < a.radius + CONFIG.shipRadius - 2) {
        damageShip(world, CONFIG.asteroidHit, 'Asteroid strike — hull -' + CONFIG.asteroidHit + '.');
        // bounce off the rock
        const ux = (ship.x - a.x) / (d || 1);
        const uy = (ship.y - a.y) / (d || 1);
        ship.vx = ux * 180;
        ship.vy = uy * 180;
      }
    }
  }

  // --- solar flare: a warning, then the zone burns -------------------------
  world.flareTimer -= dt;
  if (world.flareTimer <= 0 && !world.flareActive) {
    world.flareActive = true;
    world.flareTimer = 6; // flare lasts 6 s
    addLog(world, 'SOLAR FLARE — the star is burning. Clear the flare zone!');
  }
  if (world.flareActive) {
    world.flare = Math.min(1, world.flare + dt * 0.8);
    if (world.flareTimer <= 0) {
      world.flareActive = false;
      world.flareTimer = 16;
    }
  } else {
    world.flare = Math.max(0, world.flare - dt * 0.4);
  }
  if (world.flareActive) {
    const dStar = Math.hypot(ship.x - STAR.x, ship.y - STAR.y);
    if (dStar < CONFIG.flareRadius + STAR.radius) {
      damageShip(world, CONFIG.flareDamagePerSec * dt, null);
    }
  }

  // --- wraiths: drift toward your lamp, touch hurts ------------------------
  for (const w of world.wraiths) {
    w.phase += dt;
    if (w.stun > 0) {
      w.stun -= dt;
      continue;
    }
    const d = Math.hypot(ship.x - w.x, ship.y - w.y);
    const bright = ship.lumen / ship.lumenMax; // a bright lamp draws them
    if (d < CONFIG.wraithAggroRange && bright > 0.25) {
      const ux = (ship.x - w.x) / (d || 1);
      const uy = (ship.y - w.y) / (d || 1);
      w.vx += ux * 60 * dt;
      w.vy += uy * 60 * dt;
    } else {
      // idle drift: slow wander
      w.vx += Math.cos(w.phase * 0.5) * 8 * dt;
      w.vy += Math.sin(w.phase * 0.5) * 8 * dt;
    }
    const ws = Math.hypot(w.vx, w.vy);
    if (ws > CONFIG.wraithSpeed) {
      w.vx = (w.vx / ws) * CONFIG.wraithSpeed;
      w.vy = (w.vy / ws) * CONFIG.wraithSpeed;
    }
    w.x += w.vx * dt;
    w.y += w.vy * dt;
    if (ship.invulnerable <= 0 && d < w.radius + CONFIG.shipRadius) {
      damageShip(world, CONFIG.wraithTouch, 'A wraith brushed the hull — hull -' + CONFIG.wraithTouch + '. Scan to push them back.');
      const ux = (ship.x - w.x) / (d || 1);
      const uy = (ship.y - w.y) / (d || 1);
      ship.vx = ux * 220;
      ship.vy = uy * 220;
      w.x -= ux * 60;
      w.y -= uy * 60;
    }
  }

  // --- motes: collect starlight, refill the lamp ---------------------------
  for (const m of world.motes) {
    if (m.taken) continue;
    const d = Math.hypot(ship.x - m.x, ship.y - m.y);
    if (d < 30) {
      m.taken = true;
      world.motesCollected++;
      ship.lumen = Math.min(ship.lumenMax, ship.lumen + CONFIG.moteLumen);
      ship.salvage += 2;
    }
  }
  world.moteTimer += dt;
  if (world.moteTimer > CONFIG.moteRespawnSec) {
    world.moteTimer = 0;
    // A taken mote is gone for good; a fresh one drifts in elsewhere.
    world.motes = world.motes.filter((m) => !m.taken);
    if (world.motes.length < CONFIG.moteCount) {
      respawnMote(world, rng);
    }
  }
}

function damageShip(world, amount, logText) {
  const ship = world.ship;
  ship.hull -= amount;
  ship.invulnerable = CONFIG.invulnerableSec;
  if (logText) addLog(world, logText);
  if (ship.hull <= 0) {
    ship.hull = 0;
    world.status = 'lost';
    world.endReason = 'HULL BREACH — the Kestrel broke apart in the dark.';
  }
}

export function nearestUnchartedSite(world) {
  const ship = world.ship;
  let best = null;
  let bestD = Infinity;
  for (const s of world.sites) {
    if (!s.revealed || s.charted) continue;
    const d = Math.hypot(ship.x - s.x, ship.y - s.y) - s.radius;
    if (d < CONFIG.chartRange && d < bestD) {
      best = s;
      bestD = d;
    }
  }
  return best;
}

export function nearestSite(world) {
  const ship = world.ship;
  let best = null;
  let bestD = Infinity;
  for (const s of world.sites) {
    if (!s.revealed) continue;
    const d = Math.hypot(ship.x - s.x, ship.y - s.y);
    if (d < bestD) {
      best = s;
      bestD = d;
    }
  }
  return best;
}
