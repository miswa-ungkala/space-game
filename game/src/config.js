// Lumen Drift — balance + sector layout. One place for every number the
// designer tunes, so the game can be balanced by reading this file alone.
export const CONFIG = {
  worldWidth: 2400,
  worldHeight: 1600,
  viewWidth: 1280,
  viewHeight: 720,

  // Ship
  shipAccel: 460, // px/s^2 at full thrust
  shipMaxSpeed: 310, // px/s
  shipDrag: 0.15, // per second — a long glide, so thrust comes in pulses, not a constant burn
  shipRadius: 14,

  // Lumen (fuel AND light): every burn dims your lamp.
  lumenMax: 100,
  lumenStart: 100,
  thrustBurnPerSec: 2.5,
  scanCost: 8,
  chartCost: 5,
  moteLumen: 15,
  beaconRefuelPerSec: 25, // docking range of the home beacon refills lumen
  derelictTankBonus: 25, // +max lumen from the SS Meridian

  // Scan
  scanRadius: 430,
  scanRadiusCrystalBonus: 160, // after the Crystal Field discovery
  scanCooldownSec: 1.2,
  wraithRepel: 320, // how far a scan pulse throws a wraith back

  // Charting a site
  chartRange: 120, // px from a site's edge
  chartTimeSec: 2.0,

  // Hull + hazards
  hullMax: 100,
  hullStart: 100,
  asteroidHit: 10,
  wraithTouch: 8,
  flareDamagePerSec: 6,
  flareRadius: 280,
  invulnerableSec: 1.0, // after a hit

  // Mission clock: 12 sols, 20 s each = 240 s to chart everything.
  solsTotal: 12,
  solSeconds: 20,

  // Win / lose
  dockRange: 95, // px from the home beacon to dock and finish
  sitesTotal: 7,

  // Ambient
  moteCount: 30,
  moteRespawnSec: 9,
  wraithCount: 2,
  wraithSpeed: 55,
  wraithAggroRange: 430,
  asteroidFields: [
    { x: 950, y: 700, rocks: 12, radius: 190 },
    { x: 1620, y: 900, rocks: 12, radius: 180 },
  ],
};

// The seven sites of the Dark Reach. Each discovery is a real find with a
// real bonus that changes the next move — not a flavour line.
export const SITES = [
  {
    id: 'ember',
    name: 'EMBER-3',
    kind: 'planet',
    x: 660, y: 300, radius: 74,
    color: '#e8642a', dark: '#7a2a08', accent: '#ffb347',
    blurb: 'Volcanic world — magma vents glow through the dark.',
    find: 'MAGMA VENTS MAPPED',
    log: 'Ember-3: magma vents charted. Salvage +20. The vents light the lane to Glaciem.',
    bonus: { salvage: 20 },
  },
  {
    id: 'glaciem',
    name: 'GLACIEM',
    kind: 'moon',
    x: 1210, y: 250, radius: 52,
    color: '#bfe6ff', dark: '#3a6a8c', accent: '#eaf7ff',
    blurb: 'Ice moon — a frozen archive sleeps under the frost.',
    find: 'FROZEN ARCHIVE OPENED',
    log: 'Glaciem: frozen archive opened. It names a seventh site — THE MAW, hidden in the deep dark.',
    bonus: { reveal: 'maw', salvage: 15 },
  },
  {
    id: 'verdant',
    name: 'VERDANT',
    kind: 'planet',
    x: 1920, y: 480, radius: 88,
    color: '#3fae6a', dark: '#0e4d2a', accent: '#a5f2c0',
    blurb: 'Jungle world — spore bloom hums in the canopy.',
    find: 'SPORE BLOOM HARVESTED',
    log: 'Verdant: spore bloom harvested. Hull patched +40. The bloom glows — wraiths keep their distance here.',
    bonus: { hull: 40, salvage: 10 },
  },
  {
    id: 'halcyon',
    name: 'HALCYON RING',
    kind: 'giant',
    x: 2100, y: 1180, radius: 110,
    color: '#e8b64c', dark: '#7a5a10', accent: '#ffe9a8',
    blurb: 'Ringed gas giant — old miners left a cache in the rings.',
    find: "MINERS' CACHE FOUND",
    log: "Halcyon Ring: miners' cache found. Salvage +35. A buoy here marks the lane home.",
    bonus: { salvage: 35 },
  },
  {
    id: 'meridian',
    name: 'SS MERIDIAN',
    kind: 'derelict',
    x: 1150, y: 950, radius: 46,
    color: '#9aa4b0', dark: '#3c444e', accent: '#ffd27a',
    blurb: 'Derelict survey ship, dark for forty years.',
    find: 'FUEL TANK SALVAGED',
    log: 'SS Meridian: auxiliary tank salvaged. Max lumen +25 — your lamp burns longer now.',
    bonus: { lumenMax: 25, salvage: 10 },
  },
  {
    id: 'crystal',
    name: 'CRYSTAL FIELD',
    kind: 'field',
    x: 600, y: 1300, radius: 64,
    color: '#5fe8e0', dark: '#0b5a56', accent: '#c8fff9',
    blurb: 'A field of lumen crystals, singing in the dark.',
    find: 'LUMEN CRYSTALS TUNED',
    log: 'Crystal Field: lumen crystals tuned. Scan radius +160 — the dark pulls back further now.',
    bonus: { scanRadius: 160, salvage: 15 },
  },
  {
    id: 'maw',
    name: 'THE MAW',
    kind: 'anomaly',
    x: 1860, y: 1420, radius: 58,
    color: '#a86bff', dark: '#2a0a4d', accent: '#e3c8ff',
    blurb: 'A void anomaly. It was not on any chart — until Glaciem.',
    find: 'THE SIGNAL HEARD',
    log: 'The Maw: the Signal heard at last. Seven of seven charted. Bring it home, pilot.',
    bonus: { salvage: 25 },
    hidden: true, // not on the map until Glaciem is charted
  },
];

export const HOME_BEACON = { x: 210, y: 800, radius: 40 };
export const STAR = { x: 350, y: 350, radius: 60 };
