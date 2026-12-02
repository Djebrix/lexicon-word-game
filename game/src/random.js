// A small seeded random source (mulberry32), so a seed always deals the same letters:
// the screenshots stage the same game every time, and a player gets a fresh shuffle.
export function createRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** A whole number from 0 to `exclusive - 1`, drawn from `next`. */
export function pickInt(next, exclusive) {
  return Math.floor(next() * exclusive);
}
