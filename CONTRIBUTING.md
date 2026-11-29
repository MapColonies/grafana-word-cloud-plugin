# Contributing to `MapColonies/grafana-word-cloud-plugin`

Thank you for your interest in contributing!

## Prerequisites

- **Node.js** `>= 24.5`
- **pnpm** `11.x` (managed via `corepack enable`)
- **Docker** & **Docker Compose** (for running the local Grafana 13 + PostgreSQL + Elasticsearch stack)

## Local Development Workflow

```bash
# 1. Install dependencies
pnpm install

# 2. Run production or watch build
pnpm run build   # or `pnpm run dev` for watch mode

# 3. Boot Grafana 13 + PostgreSQL + Elasticsearch (auto-seeded)
docker compose up --build
```

Open **http://localhost:3001/d/mapcolonies-wordcloud-demo** to inspect your changes live.

### Re-Seeding Demo Data

```bash
pnpm run seed                               # Re-seed PostgreSQL + Elasticsearch
pnpm run seed -- --only postgres --stress 300 # Inject 300 synthetic words
```

## Quality Checks

Before opening a Pull Request, make sure all checks pass:

```bash
pnpm run typecheck
pnpm run lint
pnpm run test:ci
pnpm run build
pnpm run validate:react
```

To run Playwright E2E tests against the local Docker Compose stack:

```bash
pnpm exec playwright install chromium
GRAFANA_URL=http://localhost:3001 pnpm run e2e
```

## Commit Conventions

This repository enforces [Conventional Commits](https://www.conventionalcommits.org/) via `@map-colonies/commitlint-config` (e.g., `feat:`, `fix:`, `docs:`, `chore:`, `test:`).

## Keeping `@grafana/create-plugin` Scaffolding Up to Date

Do not manually edit files inside `.config/`. Extend configurations in root files (`jest.config.js`, `eslint.config.mjs`, `docker-compose.yaml`) so `pnpm dlx @grafana/create-plugin@latest update` stays clean.
