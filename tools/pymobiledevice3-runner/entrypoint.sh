#!/bin/sh
# AEGIS pymobiledevice3 runner entrypoint

set -e

DEVICE_ID=${PARAM_DEVICE_ID:-$(jq -r '.device_id // empty' /out/params.json 2>/dev/null || echo '')}

if [ -z "$DEVICE_ID" ]; then
  echo "ERROR: device_id is required"
  exit 1
fi

echo "[AEGIS] Collecting lockdown info for device: ${DEVICE_ID}"

pymobiledevice3 lockdown info -u "${DEVICE_ID}" > /out/device_info.json


