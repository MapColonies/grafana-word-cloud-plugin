import {
  FieldType,
  getFieldDisplayName,
  type DataFrame,
  type Field,
  type FormattedValue,
  type GrafanaTheme2,
} from '@grafana/data';
import type { DuplicateReducer, WordCloudOptions, WordItem } from '../types';
import { resolveWordColor } from './color';
import { parseStopWords, tokenizeText, truncateWord } from './tokenize';

interface WordAccumulator {
  fullText: string;
  sum: number;
  max: number;
  count: number;
  rawColor?: string;
  sourceFrame?: DataFrame;
  sourceField?: Field;
  sourceRowIndex?: number;
}

function findField(frame: DataFrame, configuredName: string | undefined, expectedType: FieldType): Field | undefined {
  if (configuredName) {
    const exact = frame.fields.find((f) => f.name === configuredName || getFieldDisplayName(f, frame) === configuredName);
    if (exact) {
      return exact;
    }
  }
  return frame.fields.find((f) => f.type === expectedType);
}

function addObservation(
  map: Map<string, WordAccumulator>,
  word: string,
  value: number,
  meta: {
    rawColor?: string;
    sourceFrame: DataFrame;
    sourceField: Field;
    sourceRowIndex: number;
  }
): void {
  if (!word || !Number.isFinite(value)) {
    return;
  }

  const existing = map.get(word);
  if (existing) {
    existing.sum += value;
    existing.max = Math.max(existing.max, value);
    existing.count += 1;
    if (!existing.rawColor && meta.rawColor) {
      existing.rawColor = meta.rawColor;
    }
    return;
  }

  map.set(word, {
    fullText: word,
    sum: value,
    max: value,
    count: 1,
    rawColor: meta.rawColor,
    sourceFrame: meta.sourceFrame,
    sourceField: meta.sourceField,
    sourceRowIndex: meta.sourceRowIndex,
  });
}

function reduceValue(acc: WordAccumulator, reducer: DuplicateReducer): number {
  switch (reducer) {
    case 'max':
      return acc.max;
    case 'mean':
      return acc.count > 0 ? acc.sum / acc.count : 0;
    case 'count':
      return acc.count;
    case 'sum':
    default:
      return acc.sum;
  }
}

function formatWordValue(value: number, field: Field | undefined): FormattedValue {
  if (field?.display) {
    return field.display(value);
  }
  return {
    text: Number.isInteger(value) ? String(value) : value.toFixed(2),
  };
}

/**
 * Extracts, merges, filters, sorts, and enriches WordItems from Grafana DataFrames.
 */
export function extractWords(frames: DataFrame[], options: WordCloudOptions, theme: GrafanaTheme2): WordItem[] {
  if (!frames || frames.length === 0) {
    return [];
  }

  const stopWords = parseStopWords(options.stopWords);
  const accumulators = new Map<string, WordAccumulator>();

  for (const frame of frames) {
    if (!frame.fields || frame.fields.length === 0) {
      continue;
    }

    if (options.inputMode === 'tokenize') {
      const textField = findField(frame, options.wordField, FieldType.string);
      if (!textField) {
        continue;
      }

      const colorField = options.colorField ? findField(frame, options.colorField, FieldType.string) : undefined;
      for (let i = 0; i < textField.values.length; i++) {
        const raw = textField.values[i];
        if (raw == null) {
          continue;
        }

        const rawColor = colorField?.values[i] != null ? String(colorField.values[i]) : undefined;
        const tokens = tokenizeText(String(raw), {
          delimiter: options.tokenDelimiter,
          caseNormalization: options.caseNormalization,
          stopWords,
        });

        for (const token of tokens) {
          addObservation(accumulators, token, 1, {
            rawColor,
            sourceFrame: frame,
            sourceField: textField,
            sourceRowIndex: i,
          });
        }
      }
      continue;
    }

    // Pre-aggregated `fields` mode
    const wordField = findField(frame, options.wordField, FieldType.string);
    const valueField = findField(frame, options.valueField, FieldType.number);
    const colorField = options.colorField ? findField(frame, options.colorField, FieldType.string) : undefined;

    if (wordField && valueField) {
      const len = Math.min(wordField.values.length, valueField.values.length);
      for (let i = 0; i < len; i++) {
        const rawWord = wordField.values[i];
        const rawVal = Number(valueField.values[i]);
        if (rawWord == null || !Number.isFinite(rawVal)) {
          continue;
        }

        const word = String(rawWord).trim();
        if (!word || stopWords.has(word.toLowerCase())) {
          continue;
        }

        const rawColor = colorField?.values[i] != null ? String(colorField.values[i]) : undefined;
        addObservation(accumulators, word, rawVal, {
          rawColor,
          sourceFrame: frame,
          sourceField: valueField,
          sourceRowIndex: i,
        });
      }
    } else if (!wordField && valueField) {
      // Prometheus / Elasticsearch wide-format fallback: use each numeric field's displayName as word
      const numericFields = options.valueField
        ? [valueField]
        : frame.fields.filter((f) => f.type === FieldType.number);

      for (const numField of numericFields) {
        const seriesWord = getFieldDisplayName(numField, frame, frames).trim();
        if (!seriesWord || stopWords.has(seriesWord.toLowerCase())) {
          continue;
        }

        for (let i = 0; i < numField.values.length; i++) {
          const rawVal = Number(numField.values[i]);
          if (!Number.isFinite(rawVal)) {
            continue;
          }
          addObservation(accumulators, seriesWord, rawVal, {
            sourceFrame: frame,
            sourceField: numField,
            sourceRowIndex: i,
          });
        }
      }
    }
  }

  const effectiveReducer: DuplicateReducer = options.inputMode === 'tokenize' ? 'sum' : options.duplicateReducer;

  const reduced = Array.from(accumulators.values())
    .map((acc) => ({
      acc,
      value: reduceValue(acc, effectiveReducer),
    }))
    .filter(({ value }) => {
      if (!Number.isFinite(value)) {
        return false;
      }
      if (options.minValue !== undefined && Number.isFinite(options.minValue) && value < options.minValue) {
        return false;
      }
      return true;
    })
    .sort((a, b) => b.value - a.value || a.acc.fullText.localeCompare(b.acc.fullText));

  const maxWords = Math.max(1, Math.floor(options.maxWords || 150));
  const capped = reduced.slice(0, maxWords);

  const totalPositive = capped.reduce((sum, item) => sum + Math.max(0, item.value), 0);

  return capped.map(({ acc, value }, index) => ({
    text: truncateWord(acc.fullText, options.maxWordLength),
    fullText: acc.fullText,
    value,
    percentage: totalPositive > 0 ? (Math.max(0, value) / totalPositive) * 100 : 0,
    formattedValue: formatWordValue(value, acc.sourceField),
    color: resolveWordColor({
      word: acc.fullText,
      value,
      index,
      rawColor: acc.rawColor,
      field: acc.sourceField,
      theme,
    }),
    rawColor: acc.rawColor,
    sourceFrame: acc.sourceFrame,
    sourceField: acc.sourceField,
    sourceRowIndex: acc.sourceRowIndex,
  }));
}
