import { createTheme, FieldType, toDataFrame } from '@grafana/data';
import { DEFAULT_OPTIONS, type WordCloudOptions } from '../types';
import { extractWords } from './data';

describe('extractWords', () => {
  const theme = createTheme();

  const makeOptions = (overrides: Partial<WordCloudOptions> = {}): WordCloudOptions => ({
    ...DEFAULT_OPTIONS,
    ...overrides,
  });

  it('extracts pre-aggregated word + value fields with auto-detection and calculates percentages', () => {
    const frame = toDataFrame({
      fields: [
        { name: 'term', type: FieldType.string, values: ['grafana', 'prometheus', 'loki'] },
        { name: 'hits', type: FieldType.number, values: [50, 30, 20] },
      ],
    });

    const words = extractWords([frame], makeOptions(), theme);

    expect(words).toHaveLength(3);
    expect(words[0]).toMatchObject({ fullText: 'grafana', text: 'grafana', value: 50, percentage: 50 });
    expect(words[1]).toMatchObject({ fullText: 'prometheus', value: 30, percentage: 30 });
    expect(words[2]).toMatchObject({ fullText: 'loki', value: 20, percentage: 20 });
  });

  it('merges duplicate words across multiple frames using configured reducer', () => {
    const frameA = toDataFrame({
      fields: [
        { name: 'word', type: FieldType.string, values: ['error', 'warn'] },
        { name: 'count', type: FieldType.number, values: [10, 5] },
      ],
    });
    const frameB = toDataFrame({
      fields: [
        { name: 'word', type: FieldType.string, values: ['error', 'info'] },
        { name: 'count', type: FieldType.number, values: [30, 15] },
      ],
    });

    const summed = extractWords([frameA, frameB], makeOptions({ duplicateReducer: 'sum' }), theme);
    expect(summed.find((w) => w.fullText === 'error')?.value).toBe(40);

    const averaged = extractWords([frameA, frameB], makeOptions({ duplicateReducer: 'mean' }), theme);
    expect(averaged.find((w) => w.fullText === 'error')?.value).toBe(20);

    const maxed = extractWords([frameA, frameB], makeOptions({ duplicateReducer: 'max' }), theme);
    expect(maxed.find((w) => w.fullText === 'error')?.value).toBe(30);

    const counted = extractWords([frameA, frameB], makeOptions({ duplicateReducer: 'count' }), theme);
    expect(counted.find((w) => w.fullText === 'error')?.value).toBe(2);
  });

  it('falls back to series displayName when a frame has no string field (Prometheus style)', () => {
    const frameA = toDataFrame({
      name: 'api-gateway',
      fields: [
        { name: 'Time', type: FieldType.time, values: [1000, 2000] },
        { name: 'Value', type: FieldType.number, values: [12, 18] },
      ],
    });
    const frameB = toDataFrame({
      name: 'auth-service',
      fields: [
        { name: 'Time', type: FieldType.time, values: [1000, 2000] },
        { name: 'Value', type: FieldType.number, values: [5, 5] },
      ],
    });

    const words = extractWords([frameA, frameB], makeOptions({ duplicateReducer: 'sum' }), theme);
    expect(words.map((w) => [w.fullText, w.value])).toEqual([
      ['api-gateway', 30],
      ['auth-service', 10],
    ]);
  });

  it('extracts all numeric fields from a wide-format frame when no string field exists (Elasticsearch / Prometheus wide format)', () => {
    const wideFrame = toDataFrame({
      fields: [
        { name: 'Time', type: FieldType.time, values: [1000, 2000] },
        { name: 'tile-server', type: FieldType.number, values: [40, 60] },
        { name: 'catalog-api', type: FieldType.number, values: [15, 25] },
        { name: 'auth-gateway', type: FieldType.number, values: [10, 5] },
      ],
    });

    const words = extractWords([wideFrame], makeOptions({ duplicateReducer: 'sum' }), theme);
    expect(words.map((w) => [w.fullText, w.value])).toEqual([
      ['tile-server', 100],
      ['catalog-api', 40],
      ['auth-gateway', 15],
    ]);
  });

  it('supports client-side tokenization mode with stop words and case normalization', () => {
    const frame = toDataFrame({
      fields: [
        {
          name: 'message',
          type: FieldType.string,
          values: ['Error timeout in API', 'API error retry', 'Timeout in worker'],
        },
      ],
    });

    const words = extractWords(
      [frame],
      makeOptions({
        inputMode: 'tokenize',
        caseNormalization: 'lowercase',
        stopWords: 'in',
      }),
      theme
    );

    const map = new Map(words.map((w) => [w.fullText, w.value]));
    expect(map.get('error')).toBe(2);
    expect(map.get('timeout')).toBe(2);
    expect(map.get('api')).toBe(2);
    expect(map.get('in')).toBeUndefined();
  });

  it('applies minValue, maxWords, maxWordLength, and colorField', () => {
    const frame = toDataFrame({
      fields: [
        { name: 'word', type: FieldType.string, values: ['observability', 'metrics', 'logs'] },
        { name: 'value', type: FieldType.number, values: [100, 50, 5] },
        { name: 'hex', type: FieldType.string, values: ['#aa0000', '#00aa00', '#0000aa'] },
      ],
    });

    const words = extractWords(
      [frame],
      makeOptions({
        colorField: 'hex',
        minValue: 10,
        maxWords: 1,
        maxWordLength: 6,
      }),
      theme
    );

    expect(words).toHaveLength(1);
    expect(words[0]).toMatchObject({
      fullText: 'observability',
      text: 'obser…',
      value: 100,
      color: '#aa0000',
    });
  });
});
