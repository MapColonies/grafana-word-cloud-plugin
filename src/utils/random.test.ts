import { createMulberry32 } from './random';

describe('createMulberry32', () => {
  it('produces identical deterministic sequences for the same seed', () => {
    const rngA = createMulberry32(42);
    const rngB = createMulberry32(42);

    const seqA = Array.from({ length: 20 }, () => rngA());
    const seqB = Array.from({ length: 20 }, () => rngB());

    expect(seqA).toEqual(seqB);
  });

  it('produces different sequences for different seeds', () => {
    const rngA = createMulberry32(42);
    const rngB = createMulberry32(99);

    const seqA = Array.from({ length: 10 }, () => rngA());
    const seqB = Array.from({ length: 10 }, () => rngB());

    expect(seqA).not.toEqual(seqB);
  });

  it('always returns numbers strictly within [0, 1)', () => {
    const rng = createMulberry32(1337);

    for (let i = 0; i < 1000; i++) {
      const val = rng();
      expect(val).toBeGreaterThanOrEqual(0);
      expect(val).toBeLessThan(1);
    }
  });
});
