import { FieldConfigProperty, FieldType, PanelPlugin } from '@grafana/data';
import { WordCloudPanel } from './components/WordCloudPanel';
import { DEFAULT_OPTIONS, type WordCloudOptions } from './types';

export const plugin = new PanelPlugin<WordCloudOptions>(WordCloudPanel)
  .useFieldConfig({
    standardOptions: {
      [FieldConfigProperty.Unit]: {},
      [FieldConfigProperty.Decimals]: {},
      [FieldConfigProperty.Min]: {},
      [FieldConfigProperty.Max]: {},
      [FieldConfigProperty.Thresholds]: {},
      [FieldConfigProperty.Mappings]: {},
      [FieldConfigProperty.Links]: {},
      [FieldConfigProperty.Color]: {
        settings: {
          byValueSupport: true,
          bySeriesSupport: true,
          preferThresholdsMode: false,
        },
      },
    },
  })
  .setPanelOptions((builder) => {
    return builder
      // 1. Data & Input
      .addRadio({
        path: 'inputMode',
        name: 'Input mode',
        description: 'Use pre-aggregated word/value columns or tokenize raw text client-side',
        category: ['Data'],
        defaultValue: DEFAULT_OPTIONS.inputMode,
        settings: {
          options: [
            { value: 'fields', label: 'Word + Value fields' },
            { value: 'tokenize', label: 'Tokenize text' },
          ],
        },
      })
      .addFieldNamePicker({
        path: 'wordField',
        name: 'Word / text field',
        description: 'Leave empty to auto-detect the first string field (or fall back to series name)',
        category: ['Data'],
        settings: {
          filter: (field) => field.type === FieldType.string,
          noFieldsMessage: 'No string fields found',
        },
      })
      .addFieldNamePicker({
        path: 'valueField',
        name: 'Value / count field',
        description: 'Leave empty to auto-detect the first numeric field',
        category: ['Data'],
        showIf: (config) => config.inputMode === 'fields',
        settings: {
          filter: (field) => field.type === FieldType.number,
          noFieldsMessage: 'No numeric fields found',
        },
      })
      .addFieldNamePicker({
        path: 'colorField',
        name: 'Color field (optional)',
        description: 'Optional string field containing hex/CSS/Grafana color names per word',
        category: ['Data'],
        settings: {
          filter: (field) => field.type === FieldType.string,
          noFieldsMessage: 'No string fields found',
        },
      })
      .addSelect({
        path: 'duplicateReducer',
        name: 'Duplicate word aggregation',
        description: 'How to combine repeated words across rows or multiple DataFrames',
        category: ['Data'],
        defaultValue: DEFAULT_OPTIONS.duplicateReducer,
        showIf: (config) => config.inputMode === 'fields',
        settings: {
          options: [
            { value: 'sum', label: 'Sum' },
            { value: 'max', label: 'Max' },
            { value: 'mean', label: 'Mean' },
            { value: 'count', label: 'Count' },
          ],
        },
      })
      .addNumberInput({
        path: 'maxWords',
        name: 'Max words',
        description: 'Maximum number of top-ranked words to render',
        category: ['Data'],
        defaultValue: DEFAULT_OPTIONS.maxWords,
        settings: { min: 1, max: 1000, integer: true },
      })
      .addNumberInput({
        path: 'minValue',
        name: 'Minimum value',
        description: 'Exclude words with aggregated values below this threshold',
        category: ['Data'],
        settings: { placeholder: 'No minimum' },
      })
      .addTextInput({
        path: 'stopWords',
        name: 'Stop words',
        description: 'Comma- or newline-separated words to exclude (case-insensitive)',
        category: ['Data'],
        defaultValue: DEFAULT_OPTIONS.stopWords,
        settings: { placeholder: 'the, and, of, to' },
      })

      // 2. Tokenization
      .addTextInput({
        path: 'tokenDelimiter',
        name: 'Delimiter regex',
        description: 'Unicode-aware regular expression used to split text into tokens',
        category: ['Tokenization'],
        defaultValue: DEFAULT_OPTIONS.tokenDelimiter,
        showIf: (config) => config.inputMode === 'tokenize',
      })
      .addRadio({
        path: 'caseNormalization',
        name: 'Case normalization',
        category: ['Tokenization'],
        defaultValue: DEFAULT_OPTIONS.caseNormalization,
        showIf: (config) => config.inputMode === 'tokenize',
        settings: {
          options: [
            { value: 'lowercase', label: 'Lowercase' },
            { value: 'uppercase', label: 'Uppercase' },
            { value: 'none', label: 'Preserve' },
          ],
        },
      })

      // 3. Typography & Layout
      .addTextInput({
        path: 'fontFamily',
        name: 'Font family',
        description: 'Leave empty to inherit the active Grafana theme font',
        category: ['Typography & Layout'],
        defaultValue: DEFAULT_OPTIONS.fontFamily,
        settings: { placeholder: 'Grafana theme default' },
      })
      .addSelect({
        path: 'fontWeight',
        name: 'Font weight',
        category: ['Typography & Layout'],
        defaultValue: DEFAULT_OPTIONS.fontWeight,
        settings: {
          options: [
            { value: 'normal', label: 'Normal (400)' },
            { value: '500', label: 'Medium (500)' },
            { value: '600', label: 'Semi-bold (600)' },
            { value: 'bold', label: 'Bold (700)' },
          ],
        },
      })
      .addNumberInput({
        path: 'minFontSize',
        name: 'Min font size (px)',
        category: ['Typography & Layout'],
        defaultValue: DEFAULT_OPTIONS.minFontSize,
        settings: { min: 6, max: 120, integer: true },
      })
      .addNumberInput({
        path: 'maxFontSize',
        name: 'Max font size (px)',
        category: ['Typography & Layout'],
        defaultValue: DEFAULT_OPTIONS.maxFontSize,
        settings: { min: 8, max: 200, integer: true },
      })
      .addRadio({
        path: 'fontScale',
        name: 'Font size scale',
        category: ['Typography & Layout'],
        defaultValue: DEFAULT_OPTIONS.fontScale,
        settings: {
          options: [
            { value: 'linear', label: 'Linear' },
            { value: 'sqrt', label: 'Sqrt' },
            { value: 'log', label: 'Log' },
          ],
        },
      })
      .addRadio({
        path: 'spiral',
        name: 'Spiral algorithm',
        category: ['Typography & Layout'],
        defaultValue: DEFAULT_OPTIONS.spiral,
        settings: {
          options: [
            { value: 'archimedean', label: 'Archimedean' },
            { value: 'rectangular', label: 'Rectangular' },
          ],
        },
      })
      .addNumberInput({
        path: 'padding',
        name: 'Word padding (px)',
        category: ['Typography & Layout'],
        defaultValue: DEFAULT_OPTIONS.padding,
        settings: { min: 0, max: 40, integer: true },
      })
      .addRadio({
        path: 'rotationPreset',
        name: 'Rotation',
        category: ['Typography & Layout'],
        defaultValue: DEFAULT_OPTIONS.rotationPreset,
        settings: {
          options: [
            { value: 'horizontal', label: 'Horizontal (0°)' },
            { value: 'orthogonal', label: '0° / 90°' },
            { value: 'custom', label: 'Custom' },
          ],
        },
      })
      .addNumberInput({
        path: 'minRotation',
        name: 'Min rotation (deg)',
        category: ['Typography & Layout'],
        defaultValue: DEFAULT_OPTIONS.minRotation,
        showIf: (config) => config.rotationPreset === 'custom',
        settings: { min: -180, max: 180, integer: true },
      })
      .addNumberInput({
        path: 'maxRotation',
        name: 'Max rotation (deg)',
        category: ['Typography & Layout'],
        defaultValue: DEFAULT_OPTIONS.maxRotation,
        showIf: (config) => config.rotationPreset === 'custom',
        settings: { min: -180, max: 180, integer: true },
      })
      .addNumberInput({
        path: 'rotationSteps',
        name: 'Rotation steps',
        category: ['Typography & Layout'],
        defaultValue: DEFAULT_OPTIONS.rotationSteps,
        showIf: (config) => config.rotationPreset === 'custom',
        settings: { min: 1, max: 18, integer: true },
      })
      .addNumberInput({
        path: 'maxWordLength',
        name: 'Max word length',
        description: 'Truncate long words visually (0 = unlimited; full word still shown in tooltip)',
        category: ['Typography & Layout'],
        defaultValue: DEFAULT_OPTIONS.maxWordLength,
        settings: { min: 0, max: 200, integer: true },
      })
      .addNumberInput({
        path: 'seed',
        name: 'Layout seed',
        description: 'Deterministic seed so word positions stay stable across refreshes',
        category: ['Typography & Layout'],
        defaultValue: DEFAULT_OPTIONS.seed,
        settings: { integer: true },
      })

      // 4. Interactivity
      .addBooleanSwitch({
        path: 'enableTooltip',
        name: 'Show tooltip on hover',
        category: ['Interactivity'],
        defaultValue: DEFAULT_OPTIONS.enableTooltip,
      })
      .addBooleanSwitch({
        path: 'showPercentageInTooltip',
        name: 'Show percentage share in tooltip',
        category: ['Interactivity'],
        defaultValue: DEFAULT_OPTIONS.showPercentageInTooltip,
        showIf: (config) => config.enableTooltip,
      })
      .addTextInput({
        path: 'clickVariable',
        name: 'Click-to-set dashboard variable',
        description: 'Optional dashboard variable name (without $) updated when clicking a word',
        category: ['Interactivity'],
        defaultValue: DEFAULT_OPTIONS.clickVariable,
        settings: { placeholder: 'e.g. selected_word' },
      });
  });
