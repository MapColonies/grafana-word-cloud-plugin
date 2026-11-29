# MapColonies Word Cloud Panel

A modern **Word Cloud / Tag Cloud** panel plugin for **Grafana v13+ (React 19)** built by [MapColonies](https://github.com/MapColonies).

## Highlights

- **Pre-aggregated & Tokenization Modes:** Auto-detects `word` + `value` columns, falls back to series `displayName` for Prometheus/Elasticsearch wide frames, or tokenizes raw text/log lines client-side with Unicode-aware regex and stop-word filtering.
- **Deterministic SVG Layout:** Powered by `d3-cloud` v2 with a seeded Mulberry32 PRNG so word positions remain stable across refreshes, with full Unicode and Hebrew (RTL) support.
- **Native Grafana v13 Integration:** Standard `FieldConfig` color schemes, thresholds, units, `DataLinks`, theme-aware tooltips, and optional click-to-set dashboard variables.

## Documentation & Releases

See the [GitHub repository](https://github.com/MapColonies/grafana-word-cloud-plugin) for full deployment instructions (Grafana CLI, Docker, Kubernetes/Helm, air-gapped install), query recipes, and migration tooling from `magnesium-wordcloud-panel`.
