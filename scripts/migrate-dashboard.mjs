#!/usr/bin/env node
/**
 * Migrates Grafana dashboard JSON files from `magnesium-wordcloud-panel`
 * to `mapcolonies-wordcloud-panel`.
 *
 * Usage:
 *   node scripts/migrate-dashboard.mjs <input.json> [output.json]
 *   pnpm run migrate:dashboard -- dashboard.json dashboard.migrated.json
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

function mapLegacyOptions(legacy = {}) {
  const datasourceOptions = legacy.datasource_options || {};
  const wordcloudOptions = legacy.wordcloud_options || {};
  const tokenOptions = legacy.token_options || {};

  const isTokenize = Boolean(tokenOptions.tokenize || legacy.tokenize);

  const mapped = {
    inputMode: isTokenize ? 'tokenize' : 'fields',
    wordField: datasourceOptions.text_field || legacy.text_field || undefined,
    valueField: datasourceOptions.count_field || legacy.count_field || undefined,
    duplicateReducer: 'sum',
    maxWords: Number(wordcloudOptions.max_words || legacy.max_words || 150),
    stopWords: Array.isArray(tokenOptions.stop_words)
      ? tokenOptions.stop_words.join(', ')
      : typeof tokenOptions.stop_words === 'string'
        ? tokenOptions.stop_words
        : '',
    tokenDelimiter: tokenOptions.delimiter || '[^\\p{L}\\p{N}_-]+',
    caseNormalization: tokenOptions.lowercase === false ? 'none' : 'lowercase',
    fontFamily: wordcloudOptions.font_family || legacy.font_family || '',
    fontWeight: '600',
    minFontSize: Number(wordcloudOptions.min_font_size || legacy.min_font_size || 12),
    maxFontSize: Number(wordcloudOptions.max_font_size || legacy.max_font_size || 64),
    fontScale: ['linear', 'sqrt', 'log'].includes(wordcloudOptions.scale) ? wordcloudOptions.scale : 'sqrt',
    spiral: wordcloudOptions.spiral === 'rectangular' ? 'rectangular' : 'archimedean',
    padding: Number(wordcloudOptions.padding ?? 4),
    rotationPreset:
      wordcloudOptions.rotations === 0 || wordcloudOptions.rotations === 1
        ? 'horizontal'
        : wordcloudOptions.rotations === 2
          ? 'orthogonal'
          : 'horizontal',
    minRotation: -90,
    maxRotation: 90,
    rotationSteps: 5,
    maxWordLength: 0,
    seed: 42,
    enableTooltip: wordcloudOptions.enable_tooltip !== false,
    showPercentageInTooltip: true,
    clickVariable: '',
  };

  // Strip undefined keys for clean dashboard JSON
  return Object.fromEntries(Object.entries(mapped).filter(([, v]) => v !== undefined));
}

function migratePanels(panels, stats) {
  if (!Array.isArray(panels)) {
    return;
  }

  for (const panel of panels) {
    if (panel && panel.type === 'magnesium-wordcloud-panel') {
      panel.type = 'mapcolonies-wordcloud-panel';
      panel.options = mapLegacyOptions(panel.options);
      panel.pluginVersion = '1.0.0';
      stats.migratedCount += 1;
      stats.panelTitles.push(panel.title || `Panel #${panel.id ?? 'unknown'}`);
    }

    if (panel && Array.isArray(panel.panels)) {
      migratePanels(panel.panels, stats);
    }
  }
}

const args = process.argv.slice(2).filter((arg) => arg !== '--');
if (args.length === 0) {
  console.error('Usage: node scripts/migrate-dashboard.mjs <input.json> [output.json]');
  process.exit(1);
}

const inputPath = resolve(process.cwd(), args[0]);
const outputPath = args[1] ? resolve(process.cwd(), args[1]) : inputPath.replace(/\.json$/i, '.migrated.json');

const dashboard = JSON.parse(readFileSync(inputPath, 'utf8'));
const stats = { migratedCount: 0, panelTitles: [] };

migratePanels(dashboard.panels, stats);

writeFileSync(outputPath, `${JSON.stringify(dashboard, null, 2)}\n`, 'utf8');

console.log(`Migrated ${stats.migratedCount} panel(s) -> ${outputPath}`);
if (stats.panelTitles.length > 0) {
  console.log(`Panels updated: ${stats.panelTitles.join(', ')}`);
}
