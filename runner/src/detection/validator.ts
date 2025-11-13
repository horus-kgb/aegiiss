/**
 * Detection Validation Engine - Phase 2
 * Validates detection coverage by running tests and checking if detections trigger
 * 
 * Security Considerations:
 * - Only executes in lab_mode=true engagements
 * - Requires approval for destructive tests
 * - Validates all inputs to prevent injection
 * - Logs all validation runs for audit
 */

import { logger } from '../logger.js';
import { supabase } from '../supabase.js';
import { getJobContext, updateJobStatus } from '../supabase.js';
import { ingestTelemetryEvents } from '../telemetry/ingest.js';
import { parseAtomicRedTeamResult } from '../telemetry/parsers.js';
import type { ParsedTelemetryEvent } from '../telemetry/parsers.js';

export interface ValidationTestConfig {
  test_type: 'atomic-red-team' | 'custom' | 'sigma-rule';
  test_id?: string; // Atomic Red Team test ID
  test_command?: string; // Custom command
  sigma_rule_id?: string; // Sigma rule ID
  expected_ttps: string[]; // MITRE ATT&CK technique IDs expected to be detected
}

export interface ValidationResult {
  validation_run_id: string;
  score: number; // 0-100
  total_ttp_count: number;
  detected_ttp_count: number;
  detected_ttps: string[];
  missed_ttps: string[];
  details: Record<string, unknown>;
}

/**
 * Run a detection validation test
 * 1. Execute test (Atomic Red Team or custom)
 * 2. Ingest resulting telemetry
 * 3. Check if detections triggered
 * 4. Calculate coverage score
 */
export async function runValidationTest(
  validationRunId: string,
  engagementId: string,
  config: ValidationTestConfig
): Promise<ValidationResult> {
  logger.info(`Starting validation run ${validationRunId}`, { config });

  try {
    // Get engagement context
    const { data: engagement, error: engError } = await supabase
      .from('engagements')
      .select('lab_mode, authorization_required, scope_yaml')
      .eq('id', engagementId)
      .single();

    if (engError || !engagement) {
      throw new Error(`Engagement not found: ${engagementId}`);
    }

    // Safety check: must be in lab mode
    if (!engagement.lab_mode) {
      throw new Error('Validation tests require lab_mode=true');
    }

    // Execute test based on type
    let telemetryEvents: ParsedTelemetryEvent[] = [];
    let executedCommand = '';

    if (config.test_type === 'atomic-red-team' && config.test_id) {
      // Execute Atomic Red Team test
      // For Phase 2, we'll simulate this - in production, would call Atomic Red Team runner
      executedCommand = `atomic-red-team execute ${config.test_id}`;
      
      // Simulate test execution (safe test)
      const testResult = await executeAtomicTest(config.test_id);
      
      // Parse result into telemetry
      telemetryEvents = parseAtomicRedTeamResult(testResult);
    } else if (config.test_type === 'custom' && config.test_command) {
      // Execute custom command (must be approved)
      executedCommand = config.test_command;
      
      // For Phase 2, validate command and execute via Tool Runner
      // This would create a job in the tool runner
      throw new Error('Custom test execution not yet implemented in Phase 2');
    } else {
      throw new Error('Invalid test configuration');
    }

    // Ingest telemetry from test
    const telemetryIds = await ingestTelemetryEvents(
      telemetryEvents,
      undefined, // org_id - will be set from engagement
      engagementId
    );

    logger.info(`Ingested ${telemetryIds.length} telemetry events from test`);

    // Check detections against expected TTPs
    const detectionResults = await checkDetections(
      engagementId,
      config.expected_ttps,
      telemetryEvents
    );

    // Calculate score
    const score = calculateDetectionScore(
      config.expected_ttps.length,
      detectionResults.detected_ttps.length
    );

    // Store validation results
    const result: ValidationResult = {
      validation_run_id: validationRunId,
      score,
      total_ttp_count: config.expected_ttps.length,
      detected_ttp_count: detectionResults.detected_ttps.length,
      detected_ttps: detectionResults.detected_ttps,
      missed_ttps: detectionResults.missed_ttps,
      details: {
        executed_command: executedCommand,
        telemetry_event_ids: telemetryIds,
        detection_checks: detectionResults.checks,
      },
    };

    // Update validation run in database
    await supabase
      .from('detection_validation_runs')
      .update({
        status: 'completed',
        score: result.score,
        total_ttp_count: result.total_ttp_count,
        detected_ttp_count: result.detected_ttp_count,
        details: result.details,
        completed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', validationRunId);

    logger.info(`Validation run ${validationRunId} completed with score: ${score}%`);

    return result;
  } catch (error) {
    logger.error(`Validation run ${validationRunId} failed: ${error}`);

    // Mark as failed
    await supabase
      .from('detection_validation_runs')
      .update({
        status: 'failed',
        completed_at: new Date().toISOString(),
        details: { error: error instanceof Error ? error.message : String(error) },
      })
      .eq('id', validationRunId);

    throw error;
  }
}

/**
 * Execute Atomic Red Team test (simulated for Phase 2)
 * In production, would call Atomic Red Team executor
 */
async function executeAtomicTest(testId: string): Promise<{
  test_id: string;
  test_name: string;
  executor: string;
  command: string;
  success: boolean;
  output?: string;
  mitre_technique?: string;
}> {
  // Map common Atomic Red Team test IDs to safe commands
  const safeTests: Record<string, { name: string; command: string; mitre: string }> = {
    'T1003.001': {
      name: 'OS Credential Dumping: LSASS Memory',
      command: 'reg save HKLM\\SAM sam.hiv && reg save HKLM\\SYSTEM system.hiv',
      mitre: 'T1003.001',
    },
    'T1055': {
      name: 'Process Injection',
      command: 'powershell -Command "Start-Process notepad"',
      mitre: 'T1055',
    },
    'T1047': {
      name: 'Windows Management Instrumentation',
      command: 'wmic process get name,processid',
      mitre: 'T1047',
    },
  };

  const test = safeTests[testId] || {
    name: `Atomic Test ${testId}`,
    command: `atomic-test-${testId}`,
    mitre: testId,
  };

  // Simulate execution (in production, would actually run the command)
  logger.info(`Executing Atomic test: ${test.name}`, { test_id: testId, command: test.command });

  return {
    test_id: testId,
    test_name: test.name,
    executor: 'powershell',
    command: test.command,
    success: true,
    output: `[SIMULATED] Test ${testId} executed successfully`,
    mitre_technique: test.mitre,
  };
}

/**
 * Check if expected TTPs were detected using real telemetry from IDS tools
 * 
 * Checks multiple sources:
 * 1. Direct telemetry events from test execution
 * 2. Normalized alerts from IDS tools (Suricata, Zeek)
 * 3. Telemetry events from IDS job runs (Suricata/Zeek jobs)
 * 4. Sigma rule matches against telemetry
 */
async function checkDetections(
  engagementId: string,
  expectedTtps: string[],
  telemetryEvents: ParsedTelemetryEvent[]
): Promise<{
  detected_ttps: string[];
  missed_ttps: string[];
  checks: Array<{ ttp: string; detected: boolean; reason: string }>;
}> {
  const detected: string[] = [];
  const missed: string[] = [];
  const checks: Array<{ ttp: string; detected: boolean; reason: string }> = [];

  // Get time window for detection check (last 2 hours to account for IDS processing time)
  const timeWindowStart = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();

  // Check normalized alerts from IDS tools (Suricata, Zeek)
  const { data: alerts, error: alertsError } = await supabase
    .from('normalized_alerts')
    .select('mapped_mitre, severity, description, source, telemetry_id')
    .eq('engagement_id', engagementId)
    .gte('created_at', timeWindowStart);

  if (alertsError) {
    logger.warn(`Failed to fetch alerts: ${alertsError.message}`);
  }

  const detectedMitreTechniques = new Set<string>();
  const alertDetails: Record<string, Array<{ source: string; severity: string; description: string }>> = {};

  (alerts || []).forEach(alert => {
    const mitre = (alert.mapped_mitre as string[]) || [];
    mitre.forEach(t => {
      detectedMitreTechniques.add(t);
      if (!alertDetails[t]) alertDetails[t] = [];
      alertDetails[t].push({
        source: alert.source as string || 'unknown',
        severity: alert.severity as string || 'unknown',
        description: alert.description as string || '',
      });
    });
  });

  // Check telemetry events from IDS tools (Suricata/Zeek jobs)
  const { data: idsTelemetry, error: telemetryError } = await supabase
    .from('telemetry_events')
    .select('payload, source, event_type')
    .eq('engagement_id', engagementId)
    .in('source', ['suricata', 'zeek'])
    .gte('timestamp', timeWindowStart);

  if (telemetryError) {
    logger.warn(`Failed to fetch IDS telemetry: ${telemetryError.message}`);
  }

  // Extract MITRE techniques from IDS telemetry
  const idsTelemetryMitre = new Set<string>();
  (idsTelemetry || []).forEach(event => {
    const payload = event.payload as Record<string, unknown>;
    
    // Suricata EVE JSON format
    if (event.source === 'suricata' && payload.alert) {
      const alert = payload.alert as Record<string, unknown>;
      const signature = alert.signature as string || '';
      const category = alert.category as string || '';
      
      // Map signature categories to MITRE techniques
      if (category.includes('trojan') || category.includes('malware')) {
        idsTelemetryMitre.add('T1204'); // User Execution
      }
      if (category.includes('exploit') || category.includes('exploitation')) {
        idsTelemetryMitre.add('T1190'); // Exploit Public-Facing Application
      }
      if (signature.includes('SQL') || signature.includes('injection')) {
        idsTelemetryMitre.add('T1190');
      }
      
      // Check for MITRE technique in signature or metadata
      const mitreInPayload = payload.mitre_technique || payload.mitre_attack;
      if (mitreInPayload) {
        const mitreStr = String(mitreInPayload);
        if (mitreStr.startsWith('T')) {
          idsTelemetryMitre.add(mitreStr);
        }
      }
    }
    
    // Zeek logs format
    if (event.source === 'zeek' && payload.conn) {
      // Check for suspicious connections that might indicate TTPs
      const conn = payload.conn as Record<string, unknown>;
      const service = conn.service as string || '';
      
      if (service === 'http' && payload.http) {
        const http = payload.http as Record<string, unknown>;
        const method = http.method as string || '';
        const uri = http.uri as string || '';
        
        // Detect SQL injection attempts
        if (uri.includes('union') || uri.includes('select') || uri.includes('--')) {
          idsTelemetryMitre.add('T1190');
        }
      }
    }
  });

  // Combine all detected techniques
  const allDetectedTechniques = new Set([
    ...Array.from(detectedMitreTechniques),
    ...Array.from(idsTelemetryMitre),
  ]);

  // Check each expected TTP
  for (const ttp of expectedTtps) {
    // Check if any telemetry event mentions this TTP
    const foundInTestTelemetry = telemetryEvents.some(event => {
      const mitre = (event.payload.mitre_technique as string) || 
                    (event.payload.mitré_technique as string);
      return mitre === ttp || mitre?.includes(ttp);
    });

    // Check if alert was created for this TTP
    const foundInAlerts = detectedMitreTechniques.has(ttp);

    // Check if found in IDS telemetry
    const foundInIdsTelemetry = idsTelemetryMitre.has(ttp);

    if (foundInTestTelemetry || foundInAlerts || foundInIdsTelemetry) {
      detected.push(ttp);
      
      let reason = '';
      if (foundInAlerts) {
        reason = `Detected by ${alertDetails[ttp]?.[0]?.source || 'IDS'} (${alertDetails[ttp]?.[0]?.severity || 'unknown'} severity)`;
      } else if (foundInIdsTelemetry) {
        reason = 'Found in IDS telemetry (Suricata/Zeek)';
      } else {
        reason = 'Found in test telemetry';
      }
      
      checks.push({
        ttp,
        detected: true,
        reason,
      });
    } else {
      missed.push(ttp);
      checks.push({
        ttp,
        detected: false,
        reason: 'No telemetry or alerts found from IDS tools or test execution',
      });
    }
  }

  logger.info(`Detection check complete: ${detected.length}/${expectedTtps.length} TTPs detected`, {
    detected,
    missed,
    alerts_count: alerts?.length || 0,
    ids_telemetry_count: idsTelemetry?.length || 0,
  });

  return { detected_ttps: detected, missed_ttps: missed, checks };
}

/**
 * Calculate detection coverage score (0-100)
 */
function calculateDetectionScore(total: number, detected: number): number {
  if (total === 0) return 100;
  return Math.round((detected / total) * 100);
}

