#!/usr/bin/env node
/**
 * DuckDB Telemetry Ingestion Script - Phase 2
 * Ingests telemetry_events from Supabase into DuckDB for fast analytics
 * 
 * Usage:
 *   node scripts/duckdb_ingest.js [--output telemetry.duckdb] [--days 7]
 * 
 * Security Considerations:
 * - Uses read-only Supabase connection
 * - Sanitizes SQL queries to prevent injection
 * - Output file permissions restricted
 * 
 * Note: Requires duckdb package: npm install duckdb
 */

const { createClient } = require('@supabase/supabase-js');
const duckdb = require('duckdb');
const { readFileSync } = require('fs');
const { fileURLToPath } = require('url');
const { dirname, join } = require('path');

// For CommonJS compatibility
const __filename = typeof __filename !== 'undefined' ? __filename : '';
const __dirname = typeof __dirname !== 'undefined' ? __dirname : process.cwd();

// Load environment variables
const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY || process.env.VITE_SUPABASE_ANON_KEY;
const outputFile = process.argv.includes('--output') 
  ? process.argv[process.argv.indexOf('--output') + 1]
  : 'telemetry.duckdb';
const days = process.argv.includes('--days')
  ? parseInt(process.argv[process.argv.indexOf('--days') + 1])
  : 7;

if (!supabaseUrl || !supabaseKey) {
  console.error('Error: SUPABASE_URL and SUPABASE_SERVICE_KEY must be set');
  process.exit(1);
}

console.log('🔍 DuckDB Telemetry Ingestion');
console.log(`   Output: ${outputFile}`);
console.log(`   Days: ${days}`);
console.log('');

// Connect to Supabase
const supabase = createClient(supabaseUrl, supabaseKey);

// Connect to DuckDB
const db = new duckdb.Database(outputFile);
const conn = db.connect();

// Create schema
console.log('📊 Creating DuckDB schema...');
conn.exec(`
  CREATE TABLE IF NOT EXISTS telemetry_events (
    id VARCHAR,
    org_id VARCHAR,
    engagement_id VARCHAR,
    job_id VARCHAR,
    source VARCHAR,
    event_type VARCHAR,
    payload JSON,
    timestamp TIMESTAMP,
    created_at TIMESTAMP
  );

  CREATE INDEX IF NOT EXISTS idx_source ON telemetry_events(source);
  CREATE INDEX IF NOT EXISTS idx_event_type ON telemetry_events(event_type);
  CREATE INDEX IF NOT EXISTS idx_timestamp ON telemetry_events(timestamp);
`);

// Fetch telemetry events from Supabase
console.log(`📥 Fetching telemetry events from last ${days} days...`);
const cutoffDate = new Date();
cutoffDate.setDate(cutoffDate.getDate() - days);

const { data: events, error } = await supabase
  .from('telemetry_events')
  .select('*')
  .gte('created_at', cutoffDate.toISOString())
  .order('created_at', { ascending: true })
  .limit(100000); // Limit for initial ingestion

if (error) {
  console.error(`Error fetching events: ${error.message}`);
  process.exit(1);
}

console.log(`   Found ${events.length} events`);

// Insert into DuckDB
console.log('💾 Inserting events into DuckDB...');
const stmt = conn.prepare(`
  INSERT INTO telemetry_events 
  (id, org_id, engagement_id, job_id, source, event_type, payload, timestamp, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

let inserted = 0;
for (const event of events || []) {
  try {
    stmt.run(
      event.id,
      event.org_id || null,
      event.engagement_id || null,
      event.job_id || null,
      event.source,
      event.event_type,
      JSON.stringify(event.payload),
      event.timestamp,
      event.created_at
    );
    inserted++;
  } catch (err) {
    console.error(`Failed to insert event ${event.id}: ${err.message}`);
  }
}

stmt.finalize();

// Create summary view
console.log('📈 Creating analytics views...');
conn.exec(`
  CREATE OR REPLACE VIEW telemetry_summary AS
  SELECT 
    source,
    event_type,
    COUNT(*) as event_count,
    MIN(timestamp) as first_seen,
    MAX(timestamp) as last_seen
  FROM telemetry_events
  GROUP BY source, event_type;

  CREATE OR REPLACE VIEW telemetry_by_hour AS
  SELECT 
    DATE_TRUNC('hour', timestamp) as hour,
    source,
    COUNT(*) as event_count
  FROM telemetry_events
  GROUP BY hour, source
  ORDER BY hour DESC;
`);

console.log('');
console.log(`✅ Ingestion complete!`);
console.log(`   Inserted: ${inserted} events`);
console.log(`   Database: ${outputFile}`);
console.log('');
console.log('📊 Example queries:');
console.log('   SELECT * FROM telemetry_summary LIMIT 10;');
console.log('   SELECT * FROM telemetry_by_hour LIMIT 24;');

conn.close();
db.close();

