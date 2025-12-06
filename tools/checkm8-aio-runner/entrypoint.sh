#!/bin/sh
# AEGIS checkm8-aio runner entrypoint

set -e

DEVICE_ID=${PARAM_DEVICE_ID:-$(jq -r '.device_id // empty' /out/params.json 2>/dev/null || echo '')}

if [ -z "$DEVICE_ID" ]; then
  echo "ERROR: device_id is required"
  exit 1
fi

echo "[AEGIS] Running checkm8-aio for device: ${DEVICE_ID}"
echo "[AEGIS] NOTE: Ensure checkm8-aio is installed and available in PATH inside this container."

checkm8-aio --device "${DEVICE_ID}" --output /out


