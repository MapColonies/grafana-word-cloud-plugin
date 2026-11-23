import type { CaseNormalization } from '../types';

export interface TokenizeConfig {
  delimiter: string;
  caseNormalization: CaseNormalization;
  stopWords: ReadonlySet<string>;
}

const DEFAULT_DELIMITER_FALLBACK = /\s+/u;

/**
 * Parses a comma- or newline-separated stop-words string into a normalized lowercase Set.
 */
export function parseStopWords(raw: string | undefined): Set<string> {
  if (!raw) {
    return new Set();
  }

  const words = raw
    .split(/[,\r\n]+/)
    .map((w) => w.trim().toLowerCase())
    .filter((w) => w.length > 0);

  return new Set(words);
}

/**
 * Normalizes word casing according to the selected strategy.
 */
export function normalizeWordCase(word: string, mode: CaseNormalization): string {
  switch (mode) {
    case 'lowercase':
      return word.toLowerCase();
    case 'uppercase':
      return word.toUpperCase();
    case 'none':
    default:
      return word;
  }
}

/**
 * Splits a text string into tokens using a Unicode-aware regex delimiter,
 * applies case normalization, and filters out stop words.
 */
export function tokenizeText(text: string, config: TokenizeConfig): string[] {
  if (!text) {
    return [];
  }

  let regex: RegExp;
  try {
    regex = config.delimiter ? new RegExp(config.delimiter, 'u') : DEFAULT_DELIMITER_FALLBACK;
  } catch {
    regex = DEFAULT_DELIMITER_FALLBACK;
  }

  const tokens: string[] = [];
  for (const rawToken of text.split(regex)) {
    const trimmed = rawToken.trim();
    if (!trimmed) {
      continue;
    }

    const normalized = normalizeWordCase(trimmed, config.caseNormalization);
    if (config.stopWords.has(normalized.toLowerCase())) {
      continue;
    }

    tokens.push(normalized);
  }

  return tokens;
}

/**
 * Unicode-safe truncation (does not split surrogate pairs/emojis).
 * Returns the original word if maxLength <= 0 or the word already fits.
 */
export function truncateWord(word: string, maxLength: number): string {
  if (maxLength <= 0) {
    return word;
  }

  const chars = Array.from(word);
  if (chars.length <= maxLength) {
    return word;
  }

  if (maxLength === 1) {
    return '…';
  }

  return `${chars.slice(0, maxLength - 1).join('')}…`;
}
