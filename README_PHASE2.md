# AEGIS Phase 2: Telemetry & Detection Validation

## Overview

Phase 2 adds unified telemetry ingestion, analytics, and detection validation capabilities to AEGIS. This enables security teams to:
- Ingest telemetry from multiple sources (Zeek, Suricata, osquery, Atomic Red Team)
- Validate detection coverage with automated testing
- Analyze telemetry with DuckDB for fast queries

## 🚀 Quick Start

### Prerequisites

- Phase 1 completed and running
- Node.js 18+, Docker, Redis
- Supabase project with Phase 2 migrations applied

### Installation

1. **Checkout Phase 2 branch**
   ```bash
   git checkout phase-2-telemetry
   # Or phase-2-detection-validation
   ```

2. **Apply database migrations**
   ```sql
   -- Run in Supabase SQL editor or via CLI:
   -- supabase/migrations/20250115020000_phase2_telemetry.sql
   -- supabase/migrations/20250115020001_phase2_detection_validation.sql
   ```

3. **Install dependencies**
   ```bash
   cd runner
   npm install
   cd ..
   npm install
   ```

4. **Start services**
   ```bash
   # Terminal 1: Infrastructure
   docker-compose up -d redis

   # Terminal 2: Tool Runner
   cd runner && npm run dev

   # Terminal 3: Frontend
   npm run dev
   ```

## 📊 Features

### Unified Telemetry Ingestion

**Supported Sources:**
- **Zeek**: Network logs (conn.log, http.log, dns.log)
- **Suricata**: IDS alerts (EVE JSON format)
- **osquery**: Host-based query results
- **Atomic Red Team**: Adversary emulation test results

**Telemetry Schema:**
- Normalized JSON payload
- Source and event type classification
- Timestamp and metadata
- Linked to engagements and jobs

**Files:**
- `runner/src/telemetry/parsers.ts` - Source parsers
- `runner/src/telemetry/ingest.ts` - Database ingestion
- `supabase/migrations/20250115020000_phase2_telemetry.sql` - Database schema

### Detection Validation

**Validation Process:**
1. Schedule validation run for an engagement (lab_mode=true required)
2. Execute test (Atomic Red Team or custom)
3. Ingest resulting telemetry
4. Check if detections triggered for expected TTPs
5. Calculate detection coverage score (0-100%)

**Sigma Rule Support:**
- Store Sigma rules in YAML format
- Basic transpiler to DuckDB/SQL queries
- Limited support (see limitations below)

**Files:**
- `runner/src/detection/validator.ts` - Validation engine
- `runner/src/detection/sigma.ts` - Sigma rule support
- `runner/src/detection/scheduler.ts` - Job scheduling

### DuckDB Analytics

**Ingestion Script:**
```bash
node scripts/duckdb_ingest.js [--output telemetry.duckdb] [--days 7]
```

**Usage:**
- Fast analytical queries on telemetry
- Pre-aggregated views for common queries
- Export for offline analysis

## 🎯 Acceptance Criteria

### phase-2-telemetry Branch

✅ **Parsers ingest sample outputs**
   - Zeek logs → telemetry_events
   - Suricata alerts → normalized_alerts
   - osquery results → telemetry_events
   - Atomic Red Team → telemetry_events

✅ **DuckDB ingest works**
   - Script ingests telemetry_events from Supabase
   - Creates DuckDB file with indexes
   - Analytics views created

✅ **Telemetry Explorer page**
   - Shows ingested events
   - Filtering by source, type, time range
   - CSV export functionality

### phase-2-detection-validation Branch

✅ **Validation run executes**
   - Atomic Red Team test runs in lab mode
   - Telemetry generated from test
   - Detection checks performed

✅ **Detection coverage calculated**
   - Score = detected_ttps / total_ttps * 100
   - Results stored in detection_validation_runs
   - Individual TTP results in validation_test_results

✅ **Detection Validation dashboard**
   - Shows run history
   - Displays scores and metrics
   - Ability to re-run validations

## 📁 New Files Created

### Backend
- `runner/src/telemetry/parsers.ts` - Telemetry parsers
- `runner/src/telemetry/ingest.ts` - Ingestion service
- `runner/src/detection/validator.ts` - Validation engine
- `runner/src/detection/sigma.ts` - Sigma rule support
- `runner/src/detection/scheduler.ts` - Job scheduler

### Frontend
- `src/pages/TelemetryExplorer.tsx` - Telemetry UI
- `src/pages/DetectionValidation.tsx` - Validation dashboard

### Database
- `supabase/migrations/20250115020000_phase2_telemetry.sql`
- `supabase/migrations/20250115020001_phase2_detection_validation.sql`

### Scripts
- `scripts/duckdb_ingest.js` - DuckDB ingestion
- `scripts/demo-phase2.sh` - Demo script

### Tests
- `runner/src/__tests__/telemetry.test.ts` - Parser tests

## 🧪 Testing

```bash
# Run telemetry parser tests
cd runner
npm test src/__tests__/telemetry.test.ts

# Run all tests
npm test
```

## ⚠️ Limitations & Notes

### Sigma Transpiler
- **Limited detection types**: Only supports process_creation, network_connection, file_event
- **Simplified field mappings**: Not all Sigma fields are mapped
- **No complex correlations**: AND/OR logic is simplified
- **Production recommendation**: Use Elasticsearch or Splunk for full Sigma support

### Atomic Red Team Integration
- **Phase 2**: Uses simulated test execution
- **Production**: Would require Atomic Red Team executor installation
- **Safe tests only**: Only non-destructive tests are included in demo

### DuckDB Integration
- **Phase 2**: Script-based ingestion
- **Production**: Consider real-time ingestion with DuckDB server
- **Query limits**: Large datasets may require partitioning

### Telemetry Parsing
- **Zeek**: Supports TSV format (conn/http/dns logs)
- **Suricata**: EVE JSON format required
- **Error handling**: Malformed logs are skipped with warnings

## 🔐 Security Considerations

- **RLS Policies**: All telemetry tables use Row-Level Security
- **Input Validation**: All parsers validate and sanitize input
- **Payload Truncation**: Large payloads are truncated to prevent DoS
- **Lab Mode Required**: Detection validations only run in lab_mode=true engagements
- **Rate Limiting**: Ingestion is batched to prevent database overload

## 📚 Next Steps

1. **Complete Phase 2 other branches**:
   - phase-2-playbooks
   - phase-2-ai-assist
   - phase-2-ux-collab
   - phase-2-security
   - phase-2-sdk

2. **Production Enhancements**:
   - Real Atomic Red Team executor integration
   - Full Sigma rule support (Elasticsearch backend)
   - Real-time DuckDB ingestion
   - Enhanced telemetry parsers for more sources

## 📄 API Reference

### Telemetry Ingestion
```
POST /api/telemetry/ingest
Body: {
  source: 'zeek' | 'suricata' | 'osquery' | 'atomic-red-team',
  event_type: string,
  payload: object,
  engagement_id?: string,
  job_id?: string
}
```

### Detection Validation
```
POST /api/validation/runs
Body: {
  engagement_id: string,
  name: string,
  test_type: 'atomic-red-team' | 'custom' | 'sigma-rule',
  test_config: {
    test_id?: string,
    expected_ttps: string[]
  }
}
```

## 🐛 Troubleshooting

**Telemetry not appearing:**
- Check RLS policies allow your user
- Verify engagement_id is set correctly
- Check runner logs for parsing errors

**Validation runs failing:**
- Ensure engagement has lab_mode=true
- Check that expected_ttps are valid MITRE IDs
- Verify Atomic test ID exists (for atomic-red-team type)

**DuckDB ingestion errors:**
- Check Supabase credentials
- Verify telemetry_events table exists
- Check file permissions for output file

---

For detailed API documentation, see inline code comments.
For security best practices, see `docs/SECURITY.md`.

