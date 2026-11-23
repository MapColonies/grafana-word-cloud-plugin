import { scaleLinear, scaleLog, scaleSqrt } from 'd3-scale';
import type { FontScaleType, RotationPreset } from '../types';

/**
 * Creates a safe font-size scaler mapping word values in [minValue, maxValue]
 * to pixel sizes in [minFontSize, maxFontSize].
 */
export function createFontSizeScaler(
  minValue: number,
  maxValue: number,
  minFontSize: number,
  maxFontSize: number,
  scaleType: FontScaleType
): (value: number) => number {
  const safeMinFont = Math.max(4, Math.min(minFontSize, maxFontSize));
  const safeMaxFont = Math.max(safeMinFont, maxFontSize);

  if (!Number.isFinite(minValue) || !Number.isFinite(maxValue) || minValue === maxValue) {
    const midpoint = Math.round((safeMinFont + safeMaxFont) / 2);
    return () => midpoint;
  }

  if (scaleType === 'log') {
    // Shift domain so values <= 0 are safely mapped to >= 1 for logarithmic scaling.
    const offset = minValue <= 0 ? 1 - minValue : 0;
    const scale = scaleLog()
      .domain([minValue + offset, maxValue + offset])
      .range([safeMinFont, safeMaxFont])
      .clamp(true);
    return (value: number) => scale(Math.max(1e-9, value + offset));
  }

  if (scaleType === 'sqrt') {
    const offset = minValue < 0 ? -minValue : 0;
    const scale = scaleSqrt()
      .domain([minValue + offset, maxValue + offset])
      .range([safeMinFont, safeMaxFont])
      .clamp(true);
    return (value: number) => scale(Math.max(0, value + offset));
  }

  const scale = scaleLinear().domain([minValue, maxValue]).range([safeMinFont, safeMaxFont]).clamp(true);
  return (value: number) => scale(value);
}

/**
 * Creates a deterministic rotation angle generator for `d3-cloud`.
 */
export function createRotationGenerator(
  preset: RotationPreset,
  minRotation: number,
  maxRotation: number,
  steps: number,
  rng: () => number
): () => number {
  if (preset === 'horizontal') {
    return () => 0;
  }

  if (preset === 'orthogonal') {
    return () => (rng() < 0.5 ? 0 : -90);
  }

  const safeSteps = Math.max(1, Math.floor(steps));
  if (safeSteps === 1 || minRotation === maxRotation) {
    return () => minRotation;
  }

  const low = Math.min(minRotation, maxRotation);
  const high = Math.max(minRotation, maxRotation);
  const stepSize = (high - low) / (safeSteps - 1);

  return () => {
    const idx = Math.floor(rng() * safeSteps);
    return Math.round(low + idx * stepSize);
  };
}
