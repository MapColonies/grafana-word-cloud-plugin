#!/bin/sh
set -eu

ES_URL="${ES_URL:-http://elasticsearch:9200}"
INDEX="${ES_INDEX:-mapcolonies-logs}"
NOW_ISO="$(date -u +%Y-%m-%dT%H:%M:%SZ)"

echo "Seeding Elasticsearch index '${INDEX}' at ${ES_URL} (timestamp: ${NOW_ISO})..."

# Recreate index cleanly with explicit keyword/text mappings
curl -sf -X DELETE "${ES_URL}/${INDEX}" >/dev/null 2>&1 || true

curl -sf -X PUT "${ES_URL}/${INDEX}" \
  -H 'Content-Type: application/json' \
  -d '{
    "settings": {
      "number_of_shards": 1,
      "number_of_replicas": 0
    },
    "mappings": {
      "properties": {
        "@timestamp": { "type": "date" },
        "service":    { "type": "keyword" },
        "tag":        { "type": "keyword" },
        "level":      { "type": "keyword" },
        "message":    { "type": "text" }
      }
    }
  }' >/dev/null

# Build NDJSON bulk payload with fresh timestamps so Grafana default time ranges match
BULK_FILE="/tmp/es-bulk.ndjson"
: > "${BULK_FILE}"

add_docs() {
  count="$1"
  service="$2"
  tag="$3"
  level="$4"
  message="$5"
  i=0
  while [ "$i" -lt "$count" ]; do
    printf '{"index":{"_index":"%s"}}\n' "${INDEX}" >> "${BULK_FILE}"
    printf '{"@timestamp":"%s","service":"%s","tag":"%s","level":"%s","message":"%s"}\n' \
      "${NOW_ISO}" "${service}" "${tag}" "${level}" "${message}" >> "${BULK_FILE}"
    i=$((i + 1))
  done
}

add_docs 18 "tile-server"       "orthophoto"    "INFO"  "Served orthophoto raster tile from cache for zoom level 14"
add_docs 15 "tile-server"       "wmts"          "INFO"  "WMTS GetTile request completed for MapColonies raster layer"
add_docs 13 "catalog-api"       "geospatial"    "INFO"  "Indexed geospatial metadata record in PostGIS catalog"
add_docs 11 "ingestion-worker"  "raster"        "WARN"  "Retrying raster ingestion chunk after upstream timeout"
add_docs 10 "tile-server"       "cache-miss"    "WARN"  "Cache miss detected on metatile layer fetching from object storage"
add_docs 9  "auth-gateway"      "oauth"         "INFO"  "Validated OAuth token for MapColonies dashboard user"
add_docs 8  "ingestion-worker"  "cog"           "INFO"  "Validated Cloud Optimized GeoTIFF overview pyramid successfully"
add_docs 7  "catalog-api"       "stac"          "INFO"  "Published STAC collection update for aerial imagery catalog"
add_docs 6  "alert-router"      "timeout"       "ERROR" "Upstream timeout connecting to tile-server during peak load"
add_docs 5  "telemetry-agent"   "opentelemetry" "INFO"  "Exported OpenTelemetry traces and metrics to Grafana stack"
add_docs 4  "ingestion-worker"  "checksum"      "ERROR" "Tile checksum mismatch detected during metatile queue processing"
add_docs 3  "catalog-api"       "vector-tiles"  "INFO"  "Generated vector tileset for regional road network layer"

curl -sf -X POST "${ES_URL}/_bulk?refresh=true" \
  -H 'Content-Type: application/x-ndjson' \
  --data-binary "@${BULK_FILE}" >/dev/null

rm -f "${BULK_FILE}"
echo "Done! Seeded Elasticsearch index '${INDEX}'."
