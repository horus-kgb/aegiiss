#!/bin/sh
# SQLMap tool runner entrypoint
# WARNING: Destructive tool - requires lab_mode and authorization

set -e

# Parse parameters from environment or params.json
TARGET=${TARGET:-$(jq -r '.target // empty' /out/params.json 2>/dev/null || echo '')}
METHOD=${PARAM_METHOD:-$(jq -r '.method // "GET"' /out/params.json 2>/dev/null || echo 'GET')}
DATA=${PARAM_DATA:-$(jq -r '.data // ""' /out/params.json 2>/dev/null || echo '')}
COOKIE=${PARAM_COOKIE:-$(jq -r '.cookie // ""' /out/params.json 2>/dev/null || echo '')}
LEVEL=${PARAM_LEVEL:-$(jq -r '.level // 1' /out/params.json 2>/dev/null || echo '1')}
RISK=${PARAM_RISK:-$(jq -r '.risk // 1' /out/params.json 2>/dev/null || echo '1')}

if [ -z "$TARGET" ]; then
  echo "ERROR: Target is required"
  exit 1
fi

# Build SQLMap command
CMD="python3 /opt/sqlmap/sqlmap.py -u ${TARGET} --batch --output-dir=/out --dump-all"

if [ "$METHOD" = "POST" ] && [ -n "$DATA" ]; then
  CMD="${CMD} --data=\"${DATA}\""
fi

if [ -n "$COOKIE" ]; then
  CMD="${CMD} --cookie=\"${COOKIE}\""
fi

CMD="${CMD} --level=${LEVEL} --risk=${RISK}"

echo "Executing SQLMap (DESTRUCTIVE TOOL): $CMD"
exec $CMD

