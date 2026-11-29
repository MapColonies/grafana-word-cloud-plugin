# MapColonies Grafana Word Cloud Plugin

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A modern, production-grade **Word Cloud / Tag Cloud** panel plugin for **Grafana v13+ (React 19)** built by [MapColonies](https://github.com/MapColonies).

- **Plugin ID:** `mapcolonies-wordcloud-panel`
- **Grafana Compatibility:** `>=13.0.0` (React 19, `@grafana/*` 13.x SDK)
- **Rendering:** Deterministic `d3-cloud` v2 layout + declarative React 19 `<svg>` (crisp HiDPI, Unicode & Hebrew/RTL safe)

## Features

- **Flexible Data Ingestion:**
  - **Pre-aggregated mode (default):** Auto-detects `word` (string) + `value` (number) fields, with manual field pickers.
  - **Prometheus / Time-series fallback:** Automatically uses series `displayName` when no string column exists.
  - **Client-side tokenization mode:** Splits raw text/log lines using a Unicode-aware regex delimiter, normalizes casing, and filters stop words.
  - **Multi-frame aggregation:** Merges duplicate words across rows and DataFrames (`sum`, `max`, `mean`, `count`).
- **Grafana v13 Native UX:**
  - Standard `FieldConfig` support (units, decimals, thresholds, continuous palettes, classic palette, single color, value mappings, overrides).
  - Optional per-word **Color field** picker (hex/CSS/Grafana color names).
  - Theme-aware floating tooltip with full word, formatted value, and `%` share.
  - Native **DataLinks** (single-link direct open, multi-link context menu) and optional **click-to-set dashboard variable** for drill-down filtering.
- **Deterministic & Stable Layout:** Mulberry32 seeded PRNG keeps word positions stable across dashboard refreshes.

## Quick Start (Full Local Stack with Docker Compose)

This repository includes a self-contained `docker-compose.yaml` bundling **Grafana 13**, **PostgreSQL 16**, **Elasticsearch 8.17**, automatic seed scripts (`provisioning/seed/01-seed.sql` and `provisioning/seed/seed-es.sh`), pre-configured PostgreSQL & Elasticsearch data sources, and a 7-panel demo dashboard.

```bash
# 1. Install dependencies & build the plugin
pnpm install
pnpm run build

# 2. Start PostgreSQL + Elasticsearch (auto-seeded) + Grafana 13
docker compose up --build
```

Open **http://localhost:3001** (configurable via `GRAFANA_PORT`, default `3001`) and navigate to **Dashboards -> MapColonies Word Cloud Demo**.

### On-Demand Re-Seeding

```bash
# Re-apply PostgreSQL + Elasticsearch seed data
pnpm run seed

# Re-seed only one source
pnpm run seed -- --only postgres
pnpm run seed -- --only es

# Re-seed PostgreSQL + inject 300 synthetic words for layout/performance stress testing
pnpm run seed -- --only postgres --stress 300
```

## Development & Testing

```bash
pnpm run dev           # Watch-mode webpack build
pnpm run typecheck     # TypeScript check
pnpm run lint          # ESLint check
pnpm run test:ci       # Jest + React Testing Library unit tests
pnpm run build         # Production bundle -> dist/
pnpm run validate:react # Scan built bundle for React 19 compatibility
pnpm run e2e           # Playwright E2E tests against Docker Compose stack
```

## Migrating from `magnesium-wordcloud-panel`

See [MIGRATION.md](./MIGRATION.md) for manual steps and the automated dashboard JSON migration CLI (`pnpm run migrate:dashboard`).

## License

[MIT](./LICENSE) © MapColonies
