#!/bin/sh
# AEGIS WhatsAppGDExtractor runner entrypoint

set -e

BACKUP_PATH=${PARAM_BACKUP_PATH:-$(jq -r '.backup_path // empty' /out/params.json 2>/dev/null || echo '')}

if [ -z "$BACKUP_PATH" ]; then
  echo "ERROR: backup_path is required"
  exit 1
fi

echo "[AEGIS] Running WhatsAppGDExtractor on backup: ${BACKUP_PATH}"
echo "[AEGIS] NOTE: Ensure WhatsAppGDExtractor is installed and available in PATH inside this container."

WhatsAppGDExtractor -i "${BACKUP_PATH}" -o /out


