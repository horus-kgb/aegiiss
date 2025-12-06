#!/bin/sh
# AEGIS macOSTimeline runner entrypoint

set -e

KNOWLEDGEC_DB=${PARAM_KNOWLEDGEC_DB:-$(jq -r '.knowledgec_db // empty' /out/params.json 2>/dev/null || echo '')}

if [ -z "$KNOWLEDGEC_DB" ]; then
  echo "ERROR: knowledgec_db is required"
  exit 1
fi

echo "[AEGIS] Running macOSTimeline on KnowledgeC database: ${KNOWLEDGEC_DB}"
echo "[AEGIS] NOTE: Ensure macOSTimeline is installed and available in PATH inside this container."

macostimeline -k "${KNOWLEDGEC_DB}" -o /out/timeline.json


