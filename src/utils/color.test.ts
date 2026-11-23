import { createTheme, FieldColorModeId, FieldType, toDataFrame } from '@grafana/data';
import { resolveWordColor } from './color';

describe('resolveWordColor', () => {
  const theme = createTheme();

  it('prefers explicit rawColor from colorField when provided', () => {
    const color = resolveWordColor({
      word: 'grafana',
      value: 42,
      index: 0,
      rawColor: '#ff5500',
      theme,
    });
    expect(color).toBe('#ff5500');
  });

  it('uses field.display(value).color for fixed/thresholds/continuous FieldConfig modes', () => {
    const frame = toDataFrame({
      fields: [
        {
          name: 'count',
          type: FieldType.number,
          values: [10, 90],
          config: {
            color: { mode: FieldColorModeId.Fixed, fixedColor: '#123456' },
          },
          display: (v: number) => ({
            text: String(v),
            numeric: v,
            color: '#123456',
          }),
        },
      ],
    });

    const color = resolveWordColor({
      word: 'alert',
      value: 90,
      index: 1,
      field: frame.fields[0],
      theme,
    });

    expect(color).toBe('#123456');
  });

  it('assigns distinct deterministic Grafana classic palette colors by default', () => {
    const c1 = resolveWordColor({ word: 'alpha', value: 10, index: 0, theme });
    const c2 = resolveWordColor({ word: 'beta', value: 20, index: 1, theme });
    const c1Again = resolveWordColor({ word: 'alpha', value: 10, index: 0, theme });

    expect(c1).toBeTruthy();
    expect(c2).toBeTruthy();
    expect(c1).toBe(c1Again);
    expect(c1).not.toBe(c2);
  });
});
