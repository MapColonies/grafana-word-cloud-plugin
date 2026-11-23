-- Seed schema and sample datasets for MapColonies Grafana Word Cloud Plugin

DROP TABLE IF EXISTS word_frequencies;
DROP TABLE IF EXISTS log_messages;
DROP TABLE IF EXISTS multilingual_terms;
DROP TABLE IF EXISTS service_metrics;

-- 1. Pre-aggregated word + count + optional color column
CREATE TABLE word_frequencies (
  id SERIAL PRIMARY KEY,
  word TEXT NOT NULL,
  count INTEGER NOT NULL,
  category TEXT NOT NULL,
  color TEXT NOT NULL
);

INSERT INTO word_frequencies (word, count, category, color) VALUES
  ('Grafana', 180, 'observability', '#FF9830'),
  ('MapColonies', 165, 'platform', '#5794F2'),
  ('Kubernetes', 142, 'infra', '#326CE5'),
  ('PostgreSQL', 130, 'database', '#336791'),
  ('TypeScript', 124, 'language', '#3178C6'),
  ('Prometheus', 118, 'observability', '#E6522C'),
  ('OpenTelemetry', 110, 'observability', '#73BF69'),
  ('GeoJSON', 98, 'geospatial', '#B877D9'),
  ('Raster', 92, 'geospatial', '#F2CC0C'),
  ('VectorTiles', 88, 'geospatial', '#56A64B'),
  ('React19', 84, 'frontend', '#61DAFB'),
  ('Docker', 79, 'infra', '#2496ED'),
  ('Playwright', 72, 'testing', '#45BA4B'),
  ('Loki', 68, 'observability', '#FADE2A'),
  ('Tempo', 63, 'observability', '#8AB8FF'),
  ('WMTS', 59, 'geospatial', '#FF780A'),
  ('COG', 54, 'geospatial', '#CA95E5'),
  ('PostGIS', 51, 'geospatial', '#7EB26D'),
  ('Helm', 47, 'infra', '#6ED0E0'),
  ('Terraform', 44, 'infra', '#844FBA'),
  ('Redis', 40, 'database', '#F2495C'),
  ('Kafka', 36, 'messaging', '#E0B400'),
  ('gRPC', 32, 'networking', '#5794F2'),
  ('Nginx', 28, 'networking', '#73BF69'),
  ('D3Cloud', 25, 'visualization', '#FF9830');

-- 2. Raw log lines for client-side tokenization mode
CREATE TABLE log_messages (
  id SERIAL PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  level TEXT NOT NULL,
  message TEXT NOT NULL
);

INSERT INTO log_messages (level, message) VALUES
  ('ERROR', 'Timeout connecting to tile-server upstream during raster ingestion'),
  ('WARN', 'Cache miss for metatile layer orthophoto zoom 14 retrying upstream'),
  ('INFO', 'Ingested raster dataset orthophoto successfully into PostGIS catalog'),
  ('ERROR', 'Tile-server timeout while fetching raster layer from object storage'),
  ('INFO', 'Published vector tiles update for MapColonies geospatial catalog'),
  ('WARN', 'High latency detected on PostGIS spatial index query for orthophoto'),
  ('ERROR', 'Upstream connection reset during metatile queue processing retry'),
  ('INFO', 'Completed catalog sync for geospatial raster and vector layers'),
  ('WARN', 'Memory pressure on tile-server worker node scaling replicas'),
  ('INFO', 'Grafana dashboard metrics exported via OpenTelemetry collector'),
  ('ERROR', 'Failed to decode raster tile checksum mismatch retrying ingestion'),
  ('INFO', 'Metatile queue drained successfully zero failed jobs remaining');

-- 3. Multilingual & Hebrew (RTL) terms
CREATE TABLE multilingual_terms (
  id SERIAL PRIMARY KEY,
  term TEXT NOT NULL,
  weight INTEGER NOT NULL,
  lang TEXT NOT NULL
);

INSERT INTO multilingual_terms (term, weight, lang) VALUES
  ('מיפוי', 150, 'he'),
  ('אורתופוטו', 135, 'he'),
  ('שכבות', 120, 'he'),
  ('לוויין', 108, 'he'),
  ('מערכת', 95, 'he'),
  ('נתונים', 88, 'he'),
  ('ניטור', 82, 'he'),
  ('גרפאנה', 76, 'he'),
  ('אריחים', 70, 'he'),
  ('קטלוג', 64, 'he'),
  ('תצלום-אוויר', 58, 'he'),
  ('גיאוגרפיה', 52, 'he'),
  ('Geospatial', 110, 'en'),
  ('Telemetry', 85, 'en'),
  ('🗺️ Maps', 74, 'unicode');

-- 4. Time-series service metrics (for duplicate-word aggregation testing)
CREATE TABLE service_metrics (
  ts TIMESTAMPTZ NOT NULL,
  service_name TEXT NOT NULL,
  requests INTEGER NOT NULL
);

INSERT INTO service_metrics (ts, service_name, requests) VALUES
  (NOW() - INTERVAL '30 minutes', 'tile-server', 420),
  (NOW() - INTERVAL '20 minutes', 'tile-server', 510),
  (NOW() - INTERVAL '10 minutes', 'tile-server', 480),
  (NOW() - INTERVAL '30 minutes', 'catalog-api', 210),
  (NOW() - INTERVAL '20 minutes', 'catalog-api', 260),
  (NOW() - INTERVAL '10 minutes', 'catalog-api', 240),
  (NOW() - INTERVAL '30 minutes', 'ingestion-worker', 150),
  (NOW() - INTERVAL '20 minutes', 'ingestion-worker', 190),
  (NOW() - INTERVAL '10 minutes', 'ingestion-worker', 175),
  (NOW() - INTERVAL '30 minutes', 'auth-gateway', 310),
  (NOW() - INTERVAL '20 minutes', 'auth-gateway', 295),
  (NOW() - INTERVAL '10 minutes', 'auth-gateway', 340);
