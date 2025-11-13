#!/bin/sh
# Nmap tool runner entrypoint
# Reads parameters from environment or params.json and executes nmap

set -e

# Parse parameters
TARGET=${TARGET:-$(jq -r '.target // empty' /out/params.json 2>/dev/null || echo '')}
PORTS=${PARAM_PORTS:-$(jq -r '.ports // "1-65535"' /out/params.json 2>/dev/null || echo '1-65535')}
SCAN_TYPE=${PARAM_SCAN_TYPE:-$(jq -r '.scan_type // "-sV"' /out/params.json 2>/dev/null || echo '-sV')}
TIMING=${PARAM_TIMING:-$(jq -r '.timing // "T3"' /out/params.json 2>/dev/null || echo 'T3')}

if [ -z "$TARGET" ]; then
  echo "ERROR: Target is required"
  exit 1
fi

# Build nmap command
CMD="nmap ${SCAN_TYPE} -${TIMING} -p ${PORTS} -oX /out/nmap.xml ${TARGET}"

echo "Executing: $CMD"
exec $CMD
