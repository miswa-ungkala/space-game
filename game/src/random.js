// Lumen Drift — seeded random (mulberry32). Deterministic: same seed, same sector.
// No wall clock, no Math.random anywhere in the game logic.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeRng(seed) {
  const next = mulberry32(seed);
  return {
    next,
    // float in [min, max)
    range(min, max) {
      return min + next() * (max - min);
    },
    // integer in [min, max]
    int(min, max) {
      return Math.floor(min + next() * (max - min + 1));
    },
    // pick one element
    pick(list) {
      return list[Math.floor(next() * list.length)];
    },
    // random angle in radians
    angle() {
      return next() * Math.PI * 2;
    },
  };
}
