/**
 * Creates a deterministic Mulberry32 pseudo-random number generator
 * returning values strictly in [0, 1), suitable for `d3-cloud`'s `.random()`.
 */
export function createMulberry32(seed: number): () => number {
  let state = seed | 0;

  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
