# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.2] - 2026-11-29

### Fixed
- Fixed tooltip and DataLinks menu compatibility on Grafana `13.0–13.2` by replacing `theme.typography.sm.fontSize` (Grafana 13.3+) with `theme.typography.pxToRem(12)` in `WordCloudTooltip` and `DataLinksMenu`.

### Changed
- Updated `@emotion/css` (`11.13.5`), `typescript` (`5.9.3`), `@typescript-eslint/*` (`8.74.0`), and `eslint-config-prettier` (`10.1.9`).
- Tuned `.github/dependabot.yml` to ignore semver-major updates for `webpack-cli` and `@types/node` (kept aligned with `@grafana/create-plugin` and Node 24).

## [1.0.1] - 2026-11-29

### Changed
- Upgraded Grafana SDK packages (`@grafana/data`, `@grafana/i18n`, `@grafana/runtime`, `@grafana/schema`, `@grafana/ui`) from `13.2.4` to `13.3.1` ([#9](https://github.com/MapColonies/grafana-word-cloud-plugin/pull/9)).
- Migrated deprecated `theme.typography.bodySmall` tokens to `theme.typography.sm` in `WordCloudTooltip` and `DataLinksMenu` for Grafana 13.3+ compatibility.
- Upgraded `@testing-library/jest-dom` from deprecated `6.10.0` to `8.0.0`.
- Updated GitHub Actions workflows (`action-gh-release@v3`, `e2e-version@v4.0.1`, `is-compatible@v1.1.0`, `bundle-size@v1.1.2`, `wait-for-grafana@v1.0.5`, `create-plugin-update@v2.1.1`) and tuned Dependabot rules for `.config/` toolchain packages.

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
