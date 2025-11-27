#!/bin/sh
# Nmap tool runner entrypoint
# Reads parameters from environment or params.json and executes nmap

set -e

# Parse parameters - prioritize environment variables, fallback to params.json
if [ -z "$TARGET" ] && [ -f /out/params.json ]; then
  TARGET=$(jq -r '.target // empty' /out/params.json 2>/dev/null || echo '')
fi

PORTS=${PARAM_PORTS:-$(jq -r '.ports // "1-65535"' /out/params.json 2>/dev/null || echo '1-65535')}
SCAN_TYPE=${PARAM_SCAN_TYPE:-$(jq -r '.scan_type // "-sV"' /out/params.json 2>/dev/null || echo '-sV')}
TIMING=${PARAM_TIMING:-$(jq -r '.timing // "T3"' /out/params.json 2>/dev/null || echo 'T3')}
DEFAULT_STATS_INTERVAL="15s"
STATS_INTERVAL_RAW=${PARAM_STATS_INTERVAL:-$(jq -r '.stats_interval // empty' /out/params.json 2>/dev/null || echo '')}

if [ -z "$STATS_INTERVAL_RAW" ]; then
  STATS_INTERVAL="$DEFAULT_STATS_INTERVAL"
else
  STATS_INTERVAL="$STATS_INTERVAL_RAW"
fi

if ! printf '%s' "$STATS_INTERVAL" | grep -Eq '^[0-9]+([smh])?$'; then
  echo "Invalid stats interval '$STATS_INTERVAL', falling back to $DEFAULT_STATS_INTERVAL"
  STATS_INTERVAL="$DEFAULT_STATS_INTERVAL"
fi

# Debug output
echo "[DEBUG] TARGET=${TARGET}"
echo "[DEBUG] PORTS=${PORTS}"
echo "[DEBUG] SCAN_TYPE=${SCAN_TYPE}"
echo "[DEBUG] TIMING=${TIMING}"

if [ -z "$TARGET" ]; then
  echo "ERROR: Target is required. TARGET env var is empty and params.json target is empty."
  if [ -f /out/params.json ]; then
    echo "[DEBUG] params.json contents:"
    cat /out/params.json
  fi
  exit 1
fi

# Build nmap command - use direct execution instead of exec with variable
echo "Executing: nmap ${SCAN_TYPE} -${TIMING} --stats-every ${STATS_INTERVAL} -p ${PORTS} -oX /out/nmap.xml ${TARGET}"
exec nmap ${SCAN_TYPE} -${TIMING} --stats-every ${STATS_INTERVAL} -p ${PORTS} -oX /out/nmap.xml ${TARGET}

  if [ -f /out/params.json ]; then
    echo "[DEBUG] params.json contents:"
    cat /out/params.json
  fi
  exit 1
fi

# Build nmap command - use direct execution instead of exec with variable
echo "Executing: nmap ${SCAN_TYPE} -${TIMING} --stats-every ${STATS_INTERVAL} -p ${PORTS} -oX /out/nmap.xml ${TARGET}"
exec nmap ${SCAN_TYPE} -${TIMING} --stats-every ${STATS_INTERVAL} -p ${PORTS} -oX /out/nmap.xml ${TARGET}

  if [ -f /out/params.json ]; then
    echo "[DEBUG] params.json contents:"
    cat /out/params.json
  fi
  exit 1
fi

# Build nmap command - use direct execution instead of exec with variable
echo "Executing: nmap ${SCAN_TYPE} -${TIMING} --stats-every ${STATS_INTERVAL} -p ${PORTS} -oX /out/nmap.xml ${TARGET}"
exec nmap ${SCAN_TYPE} -${TIMING} --stats-every ${STATS_INTERVAL} -p ${PORTS} -oX /out/nmap.xml ${TARGET}

  if [ -f /out/params.json ]; then
    echo "[DEBUG] params.json contents:"
    cat /out/params.json
  fi
  exit 1
fi

# Build nmap command - use direct execution instead of exec with variable
echo "Executing: nmap ${SCAN_TYPE} -${TIMING} --stats-every ${STATS_INTERVAL} -p ${PORTS} -oX /out/nmap.xml ${TARGET}"
exec nmap ${SCAN_TYPE} -${TIMING} --stats-every ${STATS_INTERVAL} -p ${PORTS} -oX /out/nmap.xml ${TARGET}

  if [ -f /out/params.json ]; then
    echo "[DEBUG] params.json contents:"
    cat /out/params.json
  fi
  exit 1
fi

# Build nmap command - use direct execution instead of exec with variable
echo "Executing: nmap ${SCAN_TYPE} -${TIMING} --stats-every ${STATS_INTERVAL} -p ${PORTS} -oX /out/nmap.xml ${TARGET}"
exec nmap ${SCAN_TYPE} -${TIMING} --stats-every ${STATS_INTERVAL} -p ${PORTS} -oX /out/nmap.xml ${TARGET}
