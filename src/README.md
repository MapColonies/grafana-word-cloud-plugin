# MapColonies Word Cloud Panel

A modern, deterministic, **React 19–native Word Cloud / Tag Cloud** panel plugin for **Grafana v13+** built by [MapColonies](https://github.com/MapColonies).

![Interactive Word Cloud, Log Tokenization & RTL Support](img/screenshots/tooltip-hover.png)

## Highlights

- **Pre-aggregated & Tokenization Modes:** Auto-detects `word` + `value` columns, falls back to series `displayName` for Prometheus and wide-format Elasticsearch queries, or tokenizes raw text/log lines client-side with Unicode-aware regex and stop-word filtering.
- **Deterministic SVG Layout:** Powered by `d3-cloud` v2 with a seeded Mulberry32 PRNG so word positions remain stable across refreshes, with full Unicode, emoji, and Hebrew/Arabic (RTL) support.
- **Native Grafana v13 Integration:** Standard `FieldConfig` color schemes, thresholds, units, `DataLinks`, theme-aware hover tooltips, and optional click-to-set dashboard variables.

## Documentation & Releases

See the [GitHub repository](https://github.com/MapColonies/grafana-word-cloud-plugin) for full deployment instructions (Grafana CLI, Docker, Kubernetes/Helm, air-gapped install), query recipes, and migration tooling from `magnesium-wordcloud-panel`.
