# Migrating from `magnesium-wordcloud-panel`

`mapcolonies-wordcloud-panel` is a clean-slate Grafana v13+ (React 19) replacement for the unmaintained `raulsperoni/magnesium-wordcloud-panel`.

## Option 1: Automated Dashboard JSON Migration

Export your Grafana dashboard JSON and run the included migration script:

```bash
pnpm run migrate:dashboard -- path/to/dashboard.json path/to/dashboard.migrated.json
```

The script recursively updates every panel with `"type": "magnesium-wordcloud-panel"` (including panels nested inside collapsed rows):

| Legacy (`magnesium-wordcloud-panel`) | New (`mapcolonies-wordcloud-panel`) |
| --- | --- |
| `type: "magnesium-wordcloud-panel"` | `type: "mapcolonies-wordcloud-panel"` |
| `datasource_options.text_field` | `options.wordField` |
| `datasource_options.count_field` | `options.valueField` |
| `token_options.tokenize` | `options.inputMode: "tokenize"` |
| `token_options.stop_words` | `options.stopWords` |
| `wordcloud_options.min_font_size` / `max_font_size` | `options.minFontSize` / `options.maxFontSize` |
| `wordcloud_options.scale` | `options.fontScale` (`linear` / `sqrt` / `log`) |
| `wordcloud_options.spiral` | `options.spiral` (`archimedean` / `rectangular`) |
| Custom color arrays | Native Grafana **Standard options -> Color scheme** (`FieldConfig`) or `options.colorField` |

Then import `dashboard.migrated.json` back into Grafana.

## Option 2: Manual Migration in Grafana UI

1. Install `mapcolonies-wordcloud-panel` and restart Grafana.
2. Open your panel in **Edit** mode and switch the visualization picker to **Word Cloud** (`mapcolonies-wordcloud-panel`).
3. Verify **Data -> Word / text field** and **Value / count field** (or leave empty to auto-detect).
4. Configure colors via Grafana's native **Standard options -> Color scheme** (Palette Classic, Continuous, Thresholds, or Single Color).
5. Optionally add **Data links** or set **Interactivity -> Click-to-set dashboard variable** for drill-down filtering.
