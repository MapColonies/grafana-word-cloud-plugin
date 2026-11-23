import { createMulberry32 } from './random';
import { createFontSizeScaler, createRotationGenerator } from './scale';

describe('createFontSizeScaler', () => {
  it('scales linearly across min..max range', () => {
    const scale = createFontSizeScaler(10, 100, 12, 60, 'linear');
    expect(scale(10)).toBeCloseTo(12);
    expect(scale(100)).toBeCloseTo(60);
    expect(scale(55)).toBeCloseTo(36);
  });

  it('scales with sqrt and log safely even when minValue is 0 or negative', () => {
    const sqrtScale = createFontSizeScaler(0, 100, 12, 60, 'sqrt');
    expect(sqrtScale(0)).toBeCloseTo(12);
    expect(sqrtScale(100)).toBeCloseTo(60);
    expect(sqrtScale(25)).toBeCloseTo(36);

    const logScale = createFontSizeScaler(0, 100, 12, 60, 'log');
    expect(logScale(0)).toBeGreaterThanOrEqual(12);
    expect(logScale(100)).toBeCloseTo(60);
    expect(Number.isFinite(logScale(0))).toBe(true);
  });

  it('returns midpoint font size when all values are equal', () => {
    const scale = createFontSizeScaler(50, 50, 12, 60, 'linear');
    expect(scale(50)).toBe(36);
  });
});

describe('createRotationGenerator', () => {
  it('always returns 0 for horizontal preset', () => {
    const gen = createRotationGenerator('horizontal', -90, 90, 5, createMulberry32(1));
    const angles = Array.from({ length: 10 }, () => gen());
    expect(angles.every((a) => a === 0)).toBe(true);
  });

  it('returns only 0 or -90 for orthogonal preset', () => {
    const gen = createRotationGenerator('orthogonal', -90, 90, 5, createMulberry32(7));
    const angles = Array.from({ length: 20 }, () => gen());
    expect(angles.every((a) => a === 0 || a === -90)).toBe(true);
    expect(new Set(angles).size).toBe(2);
  });

  it('generates evenly spaced angles in [min, max] for custom preset', () => {
    const gen = createRotationGenerator('custom', -60, 60, 3, createMulberry32(12));
    const angles = Array.from({ length: 30 }, () => gen());
    const allowed = new Set([-60, 0, 60]);
    expect(angles.every((a) => allowed.has(a))).toBe(true);
  });
});
