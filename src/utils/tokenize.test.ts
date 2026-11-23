import { parseStopWords, tokenizeText, truncateWord } from './tokenize';

describe('parseStopWords', () => {
  it('parses comma and newline separated stop words case-insensitively', () => {
    const set = parseStopWords('the, AND,\n of \r\n to ,  ');
    expect(set.has('the')).toBe(true);
    expect(set.has('and')).toBe(true);
    expect(set.has('of')).toBe(true);
    expect(set.has('to')).toBe(true);
    expect(set.size).toBe(4);
  });

  it('returns an empty set for blank input', () => {
    expect(parseStopWords('').size).toBe(0);
    expect(parseStopWords('   \n , ').size).toBe(0);
  });
});

describe('tokenizeText', () => {
  it('splits English and Unicode/Hebrew text using default Unicode delimiter', () => {
    const tokens = tokenizeText('Hello, world! שלום עולם 123', {
      delimiter: '[^\\p{L}\\p{N}_-]+',
      caseNormalization: 'lowercase',
      stopWords: new Set(['world']),
    });

    expect(tokens).toEqual(['hello', 'שלום', 'עולם', '123']);
  });

  it('supports uppercase and none case normalization', () => {
    expect(
      tokenizeText('Grafana Cloud', {
        delimiter: '\\s+',
        caseNormalization: 'uppercase',
        stopWords: new Set(),
      })
    ).toEqual(['GRAFANA', 'CLOUD']);

    expect(
      tokenizeText('Grafana Cloud', {
        delimiter: '\\s+',
        caseNormalization: 'none',
        stopWords: new Set(),
      })
    ).toEqual(['Grafana', 'Cloud']);
  });

  it('falls back safely to whitespace splitting on invalid regex delimiter', () => {
    const tokens = tokenizeText('alpha beta gamma', {
      delimiter: '[unclosed-regex',
      caseNormalization: 'lowercase',
      stopWords: new Set(),
    });

    expect(tokens).toEqual(['alpha', 'beta', 'gamma']);
  });
});

describe('truncateWord', () => {
  it('returns original word when maxLength is 0 or word fits', () => {
    expect(truncateWord('kubernetes', 0)).toBe('kubernetes');
    expect(truncateWord('grafana', 10)).toBe('grafana');
  });

  it('truncates long words with an ellipsis', () => {
    expect(truncateWord('observability', 6)).toBe('obser…');
  });

  it('handles Unicode surrogate pairs safely without splitting emojis', () => {
    expect(truncateWord('🚀🔥🌍✨', 3)).toBe('🚀🔥…');
  });
});
