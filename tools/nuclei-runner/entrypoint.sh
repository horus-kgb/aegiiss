#!/bin/sh
# Nuclei tool runner entrypoint
# Reads parameters and executes nuclei scan

set -e

# Parse parameters from environment or params.json
TARGET=${TARGET:-$(jq -r '.target // empty' /out/params.json 2>/dev/null || echo '')}
TEMPLATES=${PARAM_TEMPLATES:-$(jq -r '.templates // ""' /out/params.json 2>/dev/null || echo '')}
SEVERITY=${PARAM_SEVERITY:-$(jq -r '.severity // ""' /out/params.json 2>/dev/null || echo '')}
TAGS=${PARAM_TAGS:-$(jq -r '.tags // ""' /out/params.json 2>/dev/null || echo '')}
RATE_LIMIT=${PARAM_RATE_LIMIT:-$(jq -r '.rate_limit // 150' /out/params.json 2>/dev/null || echo '150')}

if [ -z "$TARGET" ]; then
  echo "ERROR: Target is required"
  exit 1
fi

# Build nuclei command
CMD="nuclei -target ${TARGET} -json -o /out/nuclei.json"

if [ -n "$TEMPLATES" ]; then
  CMD="${CMD} -t ${TEMPLATES}"
fi

if [ -n "$SEVERITY" ]; then
  CMD="${CMD} -severity ${SEVERITY}"
fi

if [ -n "$TAGS" ]; then
  CMD="${CMD} -tags ${TAGS}"
fi

if [ -n "$RATE_LIMIT" ]; then
  CMD="${CMD} -rate-limit ${RATE_LIMIT}"
fi

echo "Executing: $CMD"
exec $CMD

