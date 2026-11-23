import type { DataFrame, Field, FormattedValue } from '@grafana/data';

export type InputMode = 'fields' | 'tokenize';
export type DuplicateReducer = 'sum' | 'max' | 'mean' | 'count';
export type FontScaleType = 'linear' | 'sqrt' | 'log';
export type SpiralType = 'archimedean' | 'rectangular';
export type RotationPreset = 'horizontal' | 'orthogonal' | 'custom';
export type CaseNormalization = 'none' | 'lowercase' | 'uppercase';
export type FontWeightOption = 'normal' | '500' | '600' | 'bold';

export interface WordCloudOptions {
  // Data & Input
  inputMode: InputMode;
  wordField?: string;
  valueField?: string;
  colorField?: string;
  duplicateReducer: DuplicateReducer;
  maxWords: number;
  minValue?: number;

  // Tokenization (active when inputMode === 'tokenize')
  tokenDelimiter: string;
  caseNormalization: CaseNormalization;
  stopWords: string;

  // Typography & Layout
  fontFamily: string;
  fontWeight: FontWeightOption;
  minFontSize: number;
  maxFontSize: number;
  fontScale: FontScaleType;
  spiral: SpiralType;
  padding: number;
  rotationPreset: RotationPreset;
  minRotation: number;
  maxRotation: number;
  rotationSteps: number;
  maxWordLength: number;
  seed: number;

  // Interactivity
  enableTooltip: boolean;
  showPercentageInTooltip: boolean;
  clickVariable?: string;
}

export const DEFAULT_OPTIONS: WordCloudOptions = {
  inputMode: 'fields',
  wordField: undefined,
  valueField: undefined,
  colorField: undefined,
  duplicateReducer: 'sum',
  maxWords: 150,
  minValue: undefined,

  tokenDelimiter: '[^\\p{L}\\p{N}_-]+',
  caseNormalization: 'lowercase',
  stopWords: '',

  fontFamily: '',
  fontWeight: '600',
  minFontSize: 12,
  maxFontSize: 64,
  fontScale: 'sqrt',
  spiral: 'archimedean',
  padding: 4,
  rotationPreset: 'horizontal',
  minRotation: -90,
  maxRotation: 90,
  rotationSteps: 5,
  maxWordLength: 0,
  seed: 42,

  enableTooltip: true,
  showPercentageInTooltip: true,
  clickVariable: '',
};

export interface WordItem {
  /** Display text (possibly truncated by maxWordLength). */
  text: string;
  /** Full original word (never truncated; used in tooltip & click actions). */
  fullText: string;
  /** Aggregated numeric weight/frequency. */
  value: number;
  /** Percentage share of total value across displayed words (0-100). */
  percentage: number;
  /** Formatted display value using Grafana FieldConfig (units/decimals). */
  formattedValue: FormattedValue;
  /** Resolved CSS fill color. */
  color: string;
  /** Optional raw color value from a dedicated colorField. */
  rawColor?: string;
  /** Reference to source DataFrame for DataLinks resolution. */
  sourceFrame?: DataFrame;
  /** Reference to source value or word Field for DataLinks resolution. */
  sourceField?: Field;
  /** Reference row index in sourceFrame for DataLinks resolution. */
  sourceRowIndex?: number;
}

export interface PlacedWord extends WordItem {
  size: number;
  x: number;
  y: number;
  rotate: number;
  font: string;
  weight: string;
}
