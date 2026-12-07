// random.js — tiny seeded RNG (mulberry32). Screenshots must re-render
// byte-identical, so every painted scatter (fireflies, herbs, floor boards)
// draws from a fixed seed, never from Math.random at paint time.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Deterministic pick from an array by index (no RNG state to reset).
export function pick(arr, i) {
  return arr[i % arr.length];
}

// A number in [min, max) from a seeded RNG (replaces inline rnd() math).
export function range(rnd, min, max) {
  return min + rnd() * (max - min);
}

// A whole number in [min, max] from a seeded RNG.
export function int(rnd, min, max) {
  return min + Math.floor(rnd() * (max - min + 1));
}
