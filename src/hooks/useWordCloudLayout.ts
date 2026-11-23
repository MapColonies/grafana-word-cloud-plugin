import { useEffect, useMemo, useState } from 'react';
import CloudLayout from 'd3-cloud';
import type { PlacedWord, WordCloudOptions, WordItem } from '../types';
import { createMulberry32 } from '../utils/random';
import { createFontSizeScaler, createRotationGenerator } from '../utils/scale';

export interface UseWordCloudLayoutParams {
  words: WordItem[];
  width: number;
  height: number;
  options: WordCloudOptions;
  defaultFontFamily: string;
}

const RESIZE_DEBOUNCE_MS = 100;

function useDebouncedDimensions(width: number, height: number): { width: number; height: number } {
  const safeWidth = Math.floor(width);
  const safeHeight = Math.floor(height);

  const [dims, setDims] = useState({ width: safeWidth, height: safeHeight });

  useEffect(() => {
    if (dims.width === safeWidth && dims.height === safeHeight) {
      return;
    }

    const timerId = window.setTimeout(() => {
      setDims({ width: safeWidth, height: safeHeight });
    }, RESIZE_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [safeWidth, safeHeight, dims.width, dims.height]);

  return dims;
}

/**
 * Computes deterministic `d3-cloud` v2 word positions via `useMemo` with debounced
 * panel resize handling, keeping rendering 100% declarative and React 19 compliant.
 */
export function useWordCloudLayout({
  words,
  width,
  height,
  options,
  defaultFontFamily,
}: UseWordCloudLayoutParams): { placedWords: PlacedWord[] } {
  const dims = useDebouncedDimensions(width, height);

  const placedWords = useMemo<PlacedWord[]>(() => {
    if (words.length === 0 || dims.width < 20 || dims.height < 20) {
      return [];
    }

    const values = words.map((w) => w.value);
    const minVal = Math.min(...values);
    const maxVal = Math.max(...values);

    const fontSizeScale = createFontSizeScaler(
      minVal,
      maxVal,
      options.minFontSize,
      options.maxFontSize,
      options.fontScale
    );

    const rng = createMulberry32(options.seed);
    const rotateRng = createMulberry32(options.seed ^ 0x9e3779b9);
    const getRotation = createRotationGenerator(
      options.rotationPreset,
      options.minRotation,
      options.maxRotation,
      options.rotationSteps,
      rotateRng
    );

    const fontFamily = options.fontFamily.trim() || defaultFontFamily || 'sans-serif';
    const padding = Math.max(0, options.padding);

    const layout = new CloudLayout()
      .size([dims.width, dims.height])
      .overflow(false)
      .strategy(options.spiral)
      .random(rng);

    const prepared = words
      .map((word) => ({
        word,
        size: Math.max(4, Math.round(fontSizeScale(word.value))),
        rotate: getRotation(),
      }))
      .sort((a, b) => b.size - a.size);

    const result: PlacedWord[] = [];

    for (const item of prepared) {
      let sprite = null;
      try {
        sprite = layout.getSprite(item.word.text, {
          datum: item.word,
          font: fontFamily,
          weight: options.fontWeight,
          size: item.size,
          rotate: item.rotate,
          padding,
        });
      } catch {
        sprite = layout.getSprite(item.word.text, {
          datum: item.word,
          font: defaultFontFamily || 'sans-serif',
          weight: options.fontWeight,
          size: item.size,
          rotate: item.rotate,
          padding,
        });
      }

      if (!sprite) {
        continue;
      }

      const placed = layout.place(sprite);
      if (placed) {
        result.push({
          ...placed.datum,
          x: placed.x,
          y: placed.y,
          size: placed.size,
          rotate: placed.rotate,
          font: placed.font,
          weight: String(placed.weight),
        });
      }
    }

    return result;
  }, [
    words,
    dims.width,
    dims.height,
    options.minFontSize,
    options.maxFontSize,
    options.fontScale,
    options.fontFamily,
    options.fontWeight,
    options.padding,
    options.spiral,
    options.rotationPreset,
    options.minRotation,
    options.maxRotation,
    options.rotationSteps,
    options.seed,
    defaultFontFamily,
  ]);

  return { placedWords };
}
