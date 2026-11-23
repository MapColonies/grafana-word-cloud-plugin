import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import {
  FieldType,
  LoadingState,
  toDataFrame,
  type LinkModel,
  type PanelData,
  type PanelProps,
} from '@grafana/data';
import { locationService } from '@grafana/runtime';
import { DEFAULT_OPTIONS, type WordCloudOptions } from '../types';
import { WordCloudPanel } from './WordCloudPanel';

jest.mock('@grafana/runtime', () => ({
  locationService: {
    partial: jest.fn(),
  },
  PanelDataErrorView: () => <div data-testid="panel-data-error-view">No data</div>,
}));

jest.mock('d3-cloud', () => {
  return class MockCloudLayout {
    private count = 0;

    size() {
      return this;
    }
    overflow() {
      return this;
    }
    strategy() {
      return this;
    }
    random() {
      return this;
    }
    getSprite(text: string, opts: { datum: unknown; font?: string; weight?: string | number; size?: number; rotate?: number }) {
      return {
        text,
        datum: opts.datum,
        font: opts.font ?? 'sans-serif',
        weight: opts.weight ?? '600',
        size: opts.size ?? 16,
        rotate: opts.rotate ?? 0,
      };
    }
    place(sprite: { text: string; datum: unknown; font: string; weight: string | number; size: number; rotate: number }) {
      const idx = this.count++;
      return {
        ...sprite,
        x: idx * 40 - 40,
        y: idx * 20 - 20,
      };
    }
  };
});

function buildProps(overrides: Partial<PanelProps<WordCloudOptions>> = {}): PanelProps<WordCloudOptions> {
  const frame = toDataFrame({
    fields: [
      { name: 'word', type: FieldType.string, values: ['grafana', 'mapcolonies'] },
      { name: 'count', type: FieldType.number, values: [75, 25] },
    ],
  });

  const data: PanelData = {
    state: LoadingState.Done,
    series: [frame],
    timeRange: {} as PanelData['timeRange'],
  };

  return {
    id: 1,
    data,
    timeRange: data.timeRange,
    timeZone: 'utc',
    options: { ...DEFAULT_OPTIONS },
    onOptionsChange: jest.fn(),
    fieldConfig: { defaults: {}, overrides: [] },
    onFieldConfigChange: jest.fn(),
    transparent: false,
    width: 600,
    height: 400,
    renderCounter: 0,
    title: 'Word Cloud',
    eventBus: {} as PanelProps['eventBus'],
    replaceVariables: (v: string) => v,
    onChangeTimeRange: jest.fn(),
    ...overrides,
  };
}

describe('WordCloudPanel', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders PanelDataErrorView when no data series are present', () => {
    const props = buildProps({
      data: {
        state: LoadingState.Done,
        series: [],
        timeRange: {} as PanelData['timeRange'],
      },
    });

    render(<WordCloudPanel {...props} />);
    expect(screen.getByTestId('panel-data-error-view')).toBeInTheDocument();
  });

  it('renders SVG words and shows tooltip with value and percentage on hover', () => {
    render(<WordCloudPanel {...buildProps()} />);

    const words = screen.getAllByTestId('wordcloud-word');
    expect(words).toHaveLength(2);
    expect(words[0]).toHaveTextContent('grafana');
    expect(words[1]).toHaveTextContent('mapcolonies');

    fireEvent.mouseEnter(words[0], { clientX: 120, clientY: 140 });
    const tooltip = screen.getByTestId('wordcloud-tooltip');
    expect(tooltip).toHaveTextContent('grafana');
    expect(tooltip).toHaveTextContent('75');
    expect(tooltip).toHaveTextContent('75.0%');

    fireEvent.mouseLeave(words[0]);
    expect(screen.queryByTestId('wordcloud-tooltip')).not.toBeInTheDocument();
  });

  it('updates dashboard variable via locationService when clickVariable is set', () => {
    render(
      <WordCloudPanel
        {...buildProps({
          options: { ...DEFAULT_OPTIONS, clickVariable: 'selected_word' },
        })}
      />
    );

    const wordEl = screen.getByText('mapcolonies');
    fireEvent.click(wordEl);

    expect(locationService.partial).toHaveBeenCalledWith({ 'var-selected_word': 'mapcolonies' }, true);
  });

  it('opens DataLinksMenu when clicking a word with multiple DataLinks', () => {
    const links: LinkModel[] = [
      { title: 'Inspect logs', href: 'https://example.com/logs', target: '_blank', origin: {} },
      { title: 'Open traces', href: 'https://example.com/traces', target: '_blank', origin: {} },
    ];

    const frame = toDataFrame({
      fields: [
        { name: 'word', type: FieldType.string, values: ['timeout'] },
        {
          name: 'count',
          type: FieldType.number,
          values: [42],
          getLinks: () => links,
        },
      ],
    });

    render(
      <WordCloudPanel
        {...buildProps({
          data: {
            state: LoadingState.Done,
            series: [frame],
            timeRange: {} as PanelData['timeRange'],
          },
        })}
      />
    );

    fireEvent.click(screen.getByText('timeout'));

    const menu = screen.getByTestId('wordcloud-datalinks-menu');
    expect(menu).toBeInTheDocument();
    expect(screen.getByText('Inspect logs')).toBeInTheDocument();
    expect(screen.getByText('Open traces')).toBeInTheDocument();
  });
});
