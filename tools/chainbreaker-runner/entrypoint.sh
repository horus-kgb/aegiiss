#!/bin/sh
# AEGIS chainbreaker runner entrypoint

set -e

KEYCHAIN_PATH=${PARAM_KEYCHAIN_PATH:-$(jq -r '.keychain_path // empty' /out/params.json 2>/dev/null || echo '')}

if [ -z "$KEYCHAIN_PATH" ]; then
  echo "ERROR: keychain_path is required"
  exit 1
fi

echo "[AEGIS] Running chainbreaker on keychain: ${KEYCHAIN_PATH}"

python - << 'PY'
import json
import os
import sys

import chainbreaker

keychain_path = os.environ.get("KEYCHAIN_PATH")
result = {
    "keychain_path": keychain_path,
}

try:
    cb = chainbreaker.Chainbreaker(keychain_path)
    # We only verify that the keychain can be opened; detailed parsing
    # is handled by downstream tooling.
    result["opened"] = True
except Exception as exc:  # pragma: no cover - defensive
    result["opened"] = False
    result["error"] = str(exc)

out_path = "/out/keychain_report.json"
with open(out_path, "w", encoding="utf-8") as f:
    json.dump(result, f)

print(f"[AEGIS] Chainbreaker result written to {out_path}")
PY

