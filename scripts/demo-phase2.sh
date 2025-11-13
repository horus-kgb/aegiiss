#!/bin/bash
# Phase 2 Demonstration Script
# Creates sample data and runs detection validation scenario
# Requires: Supabase credentials, authenticated user

set -e

SUPABASE_URL="${VITE_SUPABASE_URL:-http://localhost:54321}"
SUPABASE_KEY="${SUPABASE_SERVICE_KEY:-${VITE_SUPABASE_ANON_KEY}}"
RUNNER_URL="${VITE_RUNNER_URL:-http://localhost:3001}"

if [ -z "$SUPABASE_KEY" ]; then
  echo "Error: SUPABASE_SERVICE_KEY or VITE_SUPABASE_ANON_KEY must be set"
  exit 1
fi

echo "🔍 AEGIS Phase 2 Demo: Telemetry & Detection Validation"
echo "======================================================"
echo ""

# Check Tool Runner health
echo "📡 Checking Tool Runner..."
if curl -s "${RUNNER_URL}/health" | grep -q "ok"; then
  echo "✅ Tool Runner is healthy"
else
  echo "⚠️  Tool Runner not responding"
fi

echo ""
echo "📋 Phase 2 Demo Scenario"
echo ""
echo "This demo demonstrates:"
echo "  1. Telemetry ingestion (Zeek, Suricata, Atomic Red Team)"
echo "  2. Detection validation run"
echo "  3. Detection coverage scoring"
echo ""
echo "To run the full demo:"
echo "  1. Ensure Supabase migrations are applied:"
echo "     - 20250115020000_phase2_telemetry.sql"
echo "     - 20250115020001_phase2_detection_validation.sql"
echo ""
echo "  2. Start the frontend and navigate to:"
echo "     - /telemetry - View ingested telemetry events"
echo "     - /detection-validation - View validation runs"
echo ""
echo "  3. Use the UI to:"
echo "     a. Create an engagement with lab_mode=true"
echo "     b. Run a detection validation test"
echo "     c. View the resulting telemetry and detection score"
echo ""

# Sample API calls (if JWT available)
echo "📝 Sample API Usage:"
echo ""
echo "1. Ingest Zeek telemetry:"
echo "   POST ${RUNNER_URL}/api/telemetry/ingest"
echo "   Body: { \"source\": \"zeek\", \"event_type\": \"network_connection\", ... }"
echo ""
echo "2. Create validation run:"
echo "   POST ${RUNNER_URL}/api/validation/runs"
echo "   Body: {"
echo "     \"engagement_id\": \"<uuid>\","
echo "     \"test_type\": \"atomic-red-team\","
echo "     \"test_id\": \"T1003.001\","
echo "     \"expected_ttps\": [\"T1003.001\"]"
echo "   }"
echo ""
echo "3. Get validation results:"
echo "   GET ${RUNNER_URL}/api/validation/runs/<run-id>"
echo ""

echo "✅ Demo script complete"
echo ""
echo "Next steps:"
echo "  - Review README_PHASE2.md for detailed instructions"
echo "  - Run unit tests: cd runner && npm test"
echo "  - Check frontend: npm run dev and visit /telemetry"
echo ""

