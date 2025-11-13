#!/bin/bash
# AEGIS Phase 1 Demonstration Script
# Creates a sample project, engagement, and runs an Nmap job
# Requires: Supabase credentials in environment, authenticated user

set -e

# Configuration
SUPABASE_URL="${VITE_SUPABASE_URL:-http://localhost:54321}"
SUPABASE_ANON_KEY="${VITE_SUPABASE_ANON_KEY}"
RUNNER_URL="${VITE_RUNNER_URL:-http://localhost:3001}"

if [ -z "$SUPABASE_ANON_KEY" ]; then
  echo "Error: VITE_SUPABASE_ANON_KEY not set"
  echo "Please set your Supabase credentials:"
  echo "  export VITE_SUPABASE_ANON_KEY=your-key"
  exit 1
fi

echo "🔍 AEGIS Phase 1 Demo Script"
echo "============================"
echo ""

# Generate a unique job ID
JOB_ID=$(uuidgen 2>/dev/null || cat /proc/sys/kernel/random/uuid 2>/dev/null || echo "job-$(date +%s)")

echo "📝 Step 1: Creating project..."
# Note: In production, you'd use the frontend or API with authentication
# This is a simplified demo - actual implementation would require auth tokens

echo "⚠️  Note: Full demo requires authenticated API calls"
echo "    For now, use the frontend UI to:"
echo "    1. Create a project"
echo "    2. Create an engagement with scope:"
echo "       targets:"
echo "         - example.com"
echo "         - 127.0.0.1"
echo "    3. Run Nmap job via UI"
echo ""

echo "🧪 Testing Tool Runner API health..."
HEALTH_RESPONSE=$(curl -s "${RUNNER_URL}/health" || echo "{}")
if echo "$HEALTH_RESPONSE" | grep -q "ok"; then
  echo "✅ Tool Runner is healthy"
else
  echo "❌ Tool Runner not responding (is it running?)"
  echo "   Start it with: cd runner && npm run dev"
fi

echo ""
echo "📊 Sample API Calls:"
echo ""
echo "1. Create Job:"
echo "   curl -X POST ${RUNNER_URL}/api/jobs \\"
echo "     -H 'Content-Type: application/json' \\"
echo "     -d '{"
echo "       \"jobId\": \"${JOB_ID}\","
echo "       \"engagementId\": \"<engagement-uuid>\","
echo "       \"toolName\": \"nmap\","
echo "       \"target\": \"example.com\","
echo "       \"parameters\": {"
echo "         \"ports\": \"80,443\","
echo "         \"scan_type\": \"-sV\""
echo "       }"
echo "     }'"
echo ""
echo "2. Get Job Status:"
echo "   curl ${RUNNER_URL}/api/jobs/${JOB_ID}"
echo ""
echo "3. Kill Job:"
echo "   curl -X POST ${RUNNER_URL}/api/jobs/${JOB_ID}/kill"
echo ""

echo "✅ Demo script complete"
echo ""
echo "Next steps:"
echo "  1. Ensure Supabase migrations are applied"
echo "  2. Start Tool Runner: cd runner && npm run dev"
echo "  3. Start Frontend: npm run dev"
echo "  4. Use the UI to create projects and run jobs"
echo ""

