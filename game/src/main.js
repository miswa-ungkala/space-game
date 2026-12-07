// Lumen Drift — the loop: title → play → pause → end. Fixed 60 Hz steps,
// seeded sector, keyboard + mouse, autopilot, and a small debug hook
// (window.__lumen) the tests drive. No wall-clock randomness anywhere.
import { CONFIG } from './config.js';
import { createWorld } from './world.js';
import { stepWorld } from './physics.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer } from './render.js';
import { applyShot } from './shots.js';

const params = new URLSearchParams(location.search);
const SEED = Number(params.get('seed') || 7);
const SHOT = params.get('shot') || '';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const renderer = createRenderer(canvas);
const input = createInput();
const audio = createAudio();
input.attach(canvas);

let world = createWorld(SEED);
let mode = SHOT ? 'playing' : 'title'; // a staged shot skips the title
let frames = 0;
let lastScans = 0;
let lastCharted = 0;
let lastMotes = 0;
let lastHull = world.ship.hull;
let lastFlare = false;

if (SHOT) {
  applyShot(world, SHOT, null);
  if (world.status !== 'playing') mode = 'end';
}

const rngForSteps = makeStepRng(SEED);
function makeStepRng(seed) {
  // The step loop needs a rng for mote respawns; a tiny LCG is enough and
  // keeps the loop independent of the world generator's stream.
  let a = (seed * 2654435761) >>> 0;
  return {
    next() {
      a = (a * 1664525 + 1013904223) >>> 0;
      return a / 4294967296;
    },
    range(min, max) {
      return min + this.next() * (max - min);
    },
    angle() {
      return this.next() * Math.PI * 2;
    },
    int(min, max) {
      return Math.floor(min + this.next() * (max - min + 1));
    },
    pick(list) {
      return list[Math.floor(this.next() * list.length)];
    },
  };
}

function restart() {
  world = createWorld(SEED);
  mode = 'title';
  lastScans = 0;
  lastCharted = 0;
  lastMotes = 0;
  lastHull = world.ship.hull;
  lastFlare = false;
  updateStatus();
}

function updateStatus() {
  if (!statusEl) return;
  statusEl.textContent = [
    `mode=${mode}`,
    `status=${world.status}`,
    `charted=${world.chartedCount}/${CONFIG.sitesTotal}`,
    `sol=${world.sol}`,
    `lumen=${Math.round(world.ship.lumen)}`,
    `hull=${Math.round(world.ship.hull)}`,
    `salvage=${world.ship.salvage}`,
  ].join(' ');
}

function screenToWorld(sx, sy) {
  const ship = world.ship;
  const camX = Math.max(0, Math.min(CONFIG.worldWidth - CONFIG.viewWidth, ship.x - CONFIG.viewWidth / 2));
  const camY = Math.max(0, Math.min(CONFIG.worldHeight - CONFIG.viewHeight, ship.y - CONFIG.viewHeight / 2));
  return { x: sx + camX, y: sy + camY };
}

function handleClick() {
  const click = input.consumeClick();
  if (!click) return;
  const p = screenToWorld(click.x, click.y);
  // Clicked a site? Target it and let the autopilot fly there.
  for (const s of world.sites) {
    if (!s.revealed) continue;
    if (Math.hypot(p.x - s.x, p.y - s.y) < s.radius + 24) {
      world.selectedSiteId = s.id;
      if (!s.charted) world.autopilot = true;
      audio.unlock();
      return;
    }
  }
  // Clicked the home beacon? Fly home.
  if (Math.hypot(p.x - 210, p.y - 800) < 90) {
    world.selectedSiteId = '';
    world.autopilot = false;
  }
}

window.addEventListener('keydown', (e) => {
  audio.unlock();
  if (e.code === 'Enter' && mode === 'title') {
    mode = 'playing';
    updateStatus();
  } else if (e.code === 'KeyR' && (mode === 'end' || mode === 'paused')) {
    restart();
  } else if (e.code === 'KeyP' && (mode === 'playing' || mode === 'paused')) {
    mode = mode === 'playing' ? 'paused' : 'playing';
    updateStatus();
  } else if (e.code === 'KeyM') {
    audio.toggleMute();
  } else if (e.code === 'KeyA' && mode === 'playing') {
    const target = world.sites.find((s) => s.id === world.selectedSiteId);
    if (target && !target.charted) world.autopilot = !world.autopilot;
  } else if (e.code === 'Tab' && mode === 'playing') {
    e.preventDefault();
    const open = world.sites.filter((s) => s.revealed && !s.charted);
    if (open.length > 0) {
      const i = open.findIndex((s) => s.id === world.selectedSiteId);
      world.selectedSiteId = open[(i + 1) % open.length].id;
      world.autopilot = false;
    }
  }
});

// Debug + test hook: state and actions, no cheats beyond what a player has.
window.__lumen = {
  get world() {
    return world;
  },
  get mode() {
    return mode;
  },
  start() {
    if (mode === 'title') mode = 'playing';
  },
  restart,
  autopilotTo(siteId) {
    world.selectedSiteId = siteId;
    world.autopilot = true;
    if (mode === 'title') mode = 'playing';
  },
  scan() {
    world.scan.cooldown = 0;
  },
};

let last = performance.now();
let acc = 0;
const STEP = 1 / 60;

function frame(now) {
  requestAnimationFrame(frame);
  let dt = (now - last) / 1000;
  last = now;
  if (dt > 0.25) dt = 0.25; // tab was away: never simulate a huge jump
  const t = now / 1000;

  if (!SHOT) {
    if (mode === 'playing') {
      acc += dt;
      while (acc >= STEP) {
        stepWorld(world, input.state, STEP, rngForSteps);
        acc -= STEP;
        if (world.status !== 'playing') {
          mode = 'end';
          if (world.status === 'won') audio.win();
          break;
        }
      }
      handleClick();
      // Sounds follow state changes, not the render.
      if (world.scansFired > lastScans) audio.scan();
      if (world.chartedCount > lastCharted) audio.discovery();
      if (world.motesCollected > lastMotes) audio.mote();
      if (world.ship.hull < lastHull) audio.hit();
      if (world.flareActive && !lastFlare) audio.alarm();
      if (world.ship.thrusting) audio.thrustOn();
      else audio.thrustOff();
      lastScans = world.scansFired;
      lastCharted = world.chartedCount;
      lastMotes = world.motesCollected;
      lastHull = world.ship.hull;
      lastFlare = world.flareActive;
      updateStatus();
    } else if (mode === 'title') {
      handleClick();
      if (input.state.anyKey) audio.unlock();
    }
  }

  renderer.render(world, mode, t);
  frames++;
  // A staged shot is ready a few frames in — before any pulse can fade.
  if (SHOT && frames === 4) window.__shotReady = true;
}

updateStatus();
requestAnimationFrame(frame);
