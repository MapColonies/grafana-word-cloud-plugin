import { FieldColorModeId, type Field, type GrafanaTheme2 } from '@grafana/data';

export interface ResolveWordColorInput {
  word: string;
  value: number;
  index: number;
  rawColor?: string;
  field?: Field;
  theme: GrafanaTheme2;
}

const FALLBACK_PALETTE = [
  'green',
  'yellow',
  'blue',
  'orange',
  'red',
  'purple',
  'super-light-blue',
  'semi-dark-green',
  'light-orange',
  'light-purple',
];

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Resolves a word's SVG fill color using:
 * 1. Explicit `rawColor` (from a configured colorField)
 * 2. Grafana FieldConfig color mode (Thresholds, Continuous, Fixed, Shades, Palette Classic)
 * 3. Deterministic Grafana theme visualization palette fallback
 */
export function resolveWordColor({ word, value, index, rawColor, field, theme }: ResolveWordColorInput): string {
  if (rawColor && rawColor.trim().length > 0) {
    return theme.visualization.getColorByName(rawColor.trim());
  }

  const colorMode = field?.config?.color?.mode;
  const isPaletteByWord =
    !colorMode ||
    colorMode === FieldColorModeId.PaletteClassic ||
    colorMode === FieldColorModeId.PaletteClassicByName;

  if (!isPaletteByWord && field?.display) {
    const displayed = field.display(value);
    if (displayed.color) {
      return theme.visualization.getColorByName(displayed.color);
    }
  }

  const palette = theme.visualization.palette.length > 0 ? theme.visualization.palette : FALLBACK_PALETTE;
  const paletteIndex =
    colorMode === FieldColorModeId.PaletteClassicByName ? hashString(word) % palette.length : index % palette.length;

  return theme.visualization.getColorByName(palette[paletteIndex]);
}
