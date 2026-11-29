# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-11-29

### Added
- Initial release of **`mapcolonies-wordcloud-panel`** targeting **Grafana v13+ (`>=13.0.0`)** and **React 19**.
- Dual data ingestion modes:
  - Pre-aggregated `word + value` field extraction with auto-detection and manual field pickers.
  - Client-side text tokenization mode with Unicode-aware regex delimiter, case normalization, and stop-words filtering.
  - Multi-frame merging with configurable duplicate reducers (`sum`, `max`, `mean`, `count`).
  - Automatic series `displayName` fallback for wide-format and time-series frames (Prometheus, Elasticsearch `Terms + Date Histogram`).
- Deterministic `d3-cloud` v2 layout engine (Mulberry32 seeded PRNG) with declarative React 19 `<svg>` rendering, debounced resize handling, and Unicode/Hebrew (RTL) support.
- Full typography and layout controls (`linear`/`sqrt`/`log` scaling, `archimedean`/`rectangular` spirals, rotation presets, padding, word truncation).
- Native Grafana `FieldConfig` coloring (Continuous palettes, Thresholds, Classic Palette, Single Color, units, decimals) plus optional per-word `colorField`.
- Rich interactivity: theme-aware floating tooltip (full word, formatted value, `%` share), hover highlighting/dimming, native Grafana `DataLinks` (single-click open or multi-link menu), and click-to-set dashboard variable (`locationService`).
- Self-contained local Docker Compose demo stack bundling Grafana 13, PostgreSQL 16, Elasticsearch 8.17, automatic seed scripts, provisioned datasources, and a 7-panel demo dashboard.
- Dashboard migration CLI (`scripts/migrate-dashboard.mjs`) and guide (`MIGRATION.md`) for migrating from `magnesium-wordcloud-panel`.
