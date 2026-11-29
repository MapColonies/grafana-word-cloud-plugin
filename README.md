# MapColonies Grafana Word Cloud Plugin

[![CI](https://github.com/MapColonies/grafana-word-cloud-plugin/actions/workflows/ci.yml/badge.svg)](https://github.com/MapColonies/grafana-word-cloud-plugin/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/MapColonies/grafana-word-cloud-plugin)](https://github.com/MapColonies/grafana-word-cloud-plugin/releases)
[![Grafana >=13.0.0](https://img.shields.io/badge/Grafana-%3E%3D13.0.0-F46800?logo=grafana&logoColor=white)](https://grafana.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A modern, production-grade **Word Cloud / Tag Cloud** panel plugin for **Grafana v13+ (React 19)** built by [MapColonies](https://github.com/MapColonies). Designed as a clean, actively maintained replacement for `magnesium-wordcloud-panel`.

- **Plugin ID:** `mapcolonies-wordcloud-panel`
- **Grafana Compatibility:** `>= 13.0.0` (React 19, `@grafana/*` 13.x SDK)
- **Rendering:** Deterministic `d3-cloud` v2 layout + declarative React 19 `<svg>` (crisp HiDPI, Unicode & Hebrew/RTL safe)

---

## Features

- **Data-Source Agnostic Ingestion:** Works with PostgreSQL, MySQL, ClickHouse, Elasticsearch, OpenSearch, Prometheus, Loki, InfluxDB, Infinity/JSON, and TestData.
  - **Pre-aggregated (`fields`) mode:** Auto-detects `word` (string) + `value` (numeric) columns, with manual field pickers.
  - **Wide-format & Time-series fallback:** Automatically uses each numeric series' `displayName` when no string column exists (Prometheus, Elasticsearch `Terms + Date Histogram`).
  - **Client-side tokenization (`tokenize`) mode:** Splits raw text/log lines using a Unicode-aware regex delimiter, normalizes case, filters stop words, and counts frequencies.
  - **Multi-frame aggregation:** Merges repeated words across rows and DataFrames using `sum`, `max`, `mean`, or `count`.
- **Grafana v13 Native UX:**
  - Full **`FieldConfig`** support: units, decimals, thresholds, continuous palettes, classic palette, single color, value mappings, and overrides.
  - Optional per-word **`colorField`** column (hex, RGB, or Grafana color names).
  - Theme-aware floating tooltip showing full (untruncated) word, formatted value, and `%` share.
  - Native **`DataLinks`** (single-link direct open, multi-link context menu) and optional **click-to-set dashboard variable** for drill-down filtering.
- **Deterministic & Stable Layout:** Mulberry32 seeded PRNG keeps word positions identical across dashboard refreshes, with debounced resize handling.

---

## Deployment & Installation

Replace `v1.0.0` / `1.0.0` below with the desired tag from the [GitHub Releases](https://github.com/MapColonies/grafana-word-cloud-plugin/releases) page.

> **Unsigned Plugin Note:** Releases published without a `GRAFANA_ACCESS_POLICY_TOKEN` are unsigned. Grafana requires explicitly allowlisting unsigned plugins via `GF_PLUGINS_ALLOW_LOADING_UNSIGNED_PLUGINS=mapcolonies-wordcloud-panel` (or `allow_loading_unsigned_plugins = mapcolonies-wordcloud-panel` under `[plugins]` in `grafana.ini`). If you sign the plugin with a Grafana Access Policy token, this allowlist is not required.

### 1. Grafana CLI (Direct from GitHub Releases)

```bash
grafana cli \
  --pluginUrl https://github.com/MapColonies/grafana-word-cloud-plugin/releases/download/v1.0.0/mapcolonies-wordcloud-panel-1.0.0.zip \
  plugins install mapcolonies-wordcloud-panel
```

Add the allowlist to `grafana.ini` (if using an unsigned release) and restart Grafana:

```ini
[plugins]
allow_loading_unsigned_plugins = mapcolonies-wordcloud-panel
```

### 2. Docker / Docker Compose

Pass the GitHub Release `.zip` URL directly to `GF_INSTALL_PLUGINS`:

```yaml
services:
  grafana:
    image: grafana/grafana:13.2.4
    ports:
      - '3000:3000'
    environment:
      GF_INSTALL_PLUGINS: 'https://github.com/MapColonies/grafana-word-cloud-plugin/releases/download/v1.0.0/mapcolonies-wordcloud-panel-1.0.0.zip;mapcolonies-wordcloud-panel'
      GF_PLUGINS_ALLOW_LOADING_UNSIGNED_PLUGINS: 'mapcolonies-wordcloud-panel'
```

### 3. Kubernetes / Helm (`grafana/grafana` Chart)

Add the plugin URL and allowlist to your Helm `values.yaml`:

```yaml
plugins:
  - https://github.com/MapColonies/grafana-word-cloud-plugin/releases/download/v1.0.0/mapcolonies-wordcloud-panel-1.0.0.zip;mapcolonies-wordcloud-panel

grafana.ini:
  plugins:
    allow_loading_unsigned_plugins: mapcolonies-wordcloud-panel
```

For **air-gapped Kubernetes clusters**, mirror `mapcolonies-wordcloud-panel-1.0.0.zip` to your internal artifact registry (Artifactory / Nexus / S3 / Nginx) and point `plugins:` to that internal URL (or mount the unzipped `mapcolonies-wordcloud-panel/` directory into `/var/lib/grafana/plugins/mapcolonies-wordcloud-panel` via an `initContainer` / PVC).

### 4. Manual / Air-Gapped Installation (with SHA256 Verification)

```bash
# 1. Download the release archive and checksum file
curl -LO https://github.com/MapColonies/grafana-word-cloud-plugin/releases/download/v1.0.0/mapcolonies-wordcloud-panel-1.0.0.zip
curl -LO https://github.com/MapColonies/grafana-word-cloud-plugin/releases/download/v1.0.0/SHA256SUMS

# 2. Verify archive integrity
sha256sum -c SHA256SUMS

# 3. Extract into Grafana's plugins directory
unzip mapcolonies-wordcloud-panel-1.0.0.zip -d /var/lib/grafana/plugins/

# 4. Restart Grafana
sudo systemctl restart grafana-server
```

### 5. Optional: Private / Community Signing

To publish signed releases automatically in GitHub Actions, generate a [Grafana Access Policy Token](https://grafana.com/developers/plugin-tools/publish-a-plugin/sign-a-plugin#generate-an-access-policy-token) and save it as a repository secret named `GRAFANA_ACCESS_POLICY_TOKEN`. The [Release workflow](.github/workflows/release.yml) automatically runs `pnpm run sign` when this secret is present.

---

## Data Source Query Recipes

### PostgreSQL / SQL (`fields` mode)

```sql
SELECT word, count, color
FROM word_frequencies
ORDER BY count DESC;
```

- Set **Input mode** to `Word + Value fields` (default).
- Optional: set **Color field** to `color` to use per-row hex/CSS colors instead of Grafana `FieldConfig` palettes.

### Elasticsearch (`Terms` Aggregation)

- **Metric:** `Count`
- **Group by:** `Terms` -> `tag` (or `service.keyword`), Order by `Doc Count` desc.
- Leave **Word / text field** and **Value / count field** empty (auto-detected).

### Elasticsearch (`Raw Data`) / Loki (`tokenize` mode)

- Query raw log documents (Elasticsearch `Raw Data` metric or Loki log query).
- Set **Input mode** to `Tokenize text`.
- Set **Word / text field** to `message` (Elasticsearch) or `Line` (Loki).
- Configure **Stop words** (e.g., `the, and, in, to, for, of`) and **Case normalization** (`Lowercase`).

### Prometheus (Time-Series Fallback)

```promql
sum by (service) (increase(http_requests_total[1h]))
```

- Leave **Word / text field** and **Value / count field** empty; the plugin automatically extracts each series' `displayName` as the word and aggregates its numeric values.

---

## Panel Options Reference

| Category | Option | Description |
| --- | --- | --- |
| **Data** | `Input mode` | `Word + Value fields` (pre-aggregated) or `Tokenize text` (client-side word counting). |
| **Data** | `Word / Value / Color field` | Explicit field pickers (auto-detects first string & numeric fields when empty). |
| **Data** | `Duplicate word aggregation` | Combine duplicate words across rows/frames via `Sum`, `Max`, `Mean`, or `Count`. |
| **Data** | `Max words` / `Minimum value` / `Stop words` | Cap rendered words (default `150`), filter low-frequency terms, and exclude stop words. |
| **Tokenization** | `Delimiter regex` / `Case normalization` | Unicode-aware regex split (default `[^\p{L}\p{N}_-]+`) and `Lowercase` / `Uppercase` / `Preserve`. |
| **Typography & Layout** | `Font family` / `Font weight` / `Min & Max size` | Inherits Grafana theme font by default; configurable pixel bounds. |
| **Typography & Layout** | `Font size scale` / `Spiral` / `Padding` | `Linear`, `Sqrt`, or `Log` scaling; `Archimedean` or `Rectangular` spiral. |
| **Typography & Layout** | `Rotation` / `Max word length` / `Layout seed` | `Horizontal`, `0° / 90°`, or custom angle steps; Unicode-safe truncation; deterministic seed. |
| **Interactivity** | `Tooltip` / `Percentage share` | Theme-aware hover tooltip showing full word, formatted value, and `%` share. |
| **Interactivity** | `Click-to-set dashboard variable` | Optional dashboard variable name (without `$`) updated via `locationService` when clicking a word. |
| **Standard options** | `Color scheme` / `Thresholds` / `Units` / `Data links` | Native Grafana `FieldConfig` styling and link interpolation (`${__data.fields.*}`, `${__value.raw}`). |

---

## Local Development Stack (Docker Compose)

This repository includes a self-contained [docker-compose.yaml](docker-compose.yaml) bundling **Grafana 13.2.4**, **PostgreSQL 16**, **Elasticsearch 8.17**, automatic seed scripts (`provisioning/seed/01-seed.sql` and `provisioning/seed/seed-es.sh`), provisioned datasources, and a 7-panel demo dashboard.

```bash
# 1. Install dependencies & build the plugin
pnpm install
pnpm run build

# 2. Start PostgreSQL + Elasticsearch (auto-seeded) + Grafana 13
docker compose up --build
```

Open **http://localhost:3001/d/mapcolonies-wordcloud-demo** (override port via `GRAFANA_PORT=3000`).

### On-Demand Re-Seeding

```bash
pnpm run seed                                 # Re-seed PostgreSQL + Elasticsearch
pnpm run seed -- --only postgres --stress 300 # Re-seed PostgreSQL + 300 synthetic words
pnpm run seed -- --only es                    # Re-seed Elasticsearch index with fresh timestamps
```

### Scripts & Testing

```bash
pnpm run dev            # Watch-mode webpack build
pnpm run typecheck      # TypeScript check
pnpm run lint           # ESLint check
pnpm run test:ci        # Jest + React Testing Library unit tests
pnpm run build          # Production bundle -> dist/
pnpm run validate:react # Scan built bundle for React 19 compatibility
GRAFANA_URL=http://localhost:3001 pnpm run e2e # Playwright E2E against Docker Compose stack
```

---

## Migrating from `magnesium-wordcloud-panel`

See [MIGRATION.md](./MIGRATION.md) for manual migration steps and the automated dashboard JSON migration CLI (`pnpm run migrate:dashboard`).

## Contributing & Security

- Contributions welcome — see [CONTRIBUTING.md](./CONTRIBUTING.md).
- Security disclosures — see [SECURITY.md](./SECURITY.md).

## License

[MIT](./LICENSE) © MapColonies
