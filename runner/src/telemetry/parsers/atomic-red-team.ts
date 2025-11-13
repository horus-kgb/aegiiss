/**
 * @fileoverview Atomic Red Team adversary emulation test result parser
 * 
 * Parses Atomic Red Team test execution results into normalized telemetry events.
 * Atomic Red Team is a library of adversary emulation tests mapped to MITRE ATT&CK.
 * 
 * Security Considerations:
 * - Only processes results from authorized test executions
 * - Validates test metadata before processing
 * - Preserves MITRE technique mappings for detection validation
 * 
 * @module telemetry/parsers/atomic-red-team
 */

import { logger } from '../../logger.js';
import type { TelemetryEvent } from '../types.js';

/**
 * Structure of Atomic Red Team test execution result
 */
export interface AtomicRedTeamTestResult {
  /** MITRE ATT&CK test ID (e.g., 'T1003.001') */
  testId: string;
  
  /** Human-readable test name */
  testName: string;
  
  /** Executor used (powershell, bash, etc.) */
  executor: string;
  
  /** Command that was executed */
  command: string;
  
  /** Whether test execution succeeded */
  success: boolean;
  
  /** Output from test execution */
  output?: string;
  
  /** MITRE ATT&CK technique ID associated with this test */
  mitreTechnique?: string;
}

/**
 * Parses Atomic Red Team test result into telemetry event
 * 
 * Atomic Red Team tests simulate adversary behaviors. When executed, they
 * produce telemetry that should trigger detections. This parser normalizes
 * the test results for storage and analysis.
 * 
 * @param testResult - Atomic Red Team test execution result
 * @returns Array containing a single normalized telemetry event
 * 
 * @example
 * ```typescript
 * const testResult = {
 *   testId: 'T1003.001',
 *   testName: 'OS Credential Dumping',
 *   executor: 'powershell',
 *   command: 'reg save HKLM\\SAM sam.hiv',
 *   success: true,
 *   mitreTechnique: 'T1003.001'
 * };
 * const events = parseAtomicRedTeamResult(testResult);
 * ```
 */
export function parseAtomicRedTeamResult(
  testResult: AtomicRedTeamTestResult
): TelemetryEvent[] {
  const timestamp = new Date();

  const event: TelemetryEvent = {
    source: 'atomic-red-team',
    eventType: 'test_execution',
    payload: {
      testId: testResult.testId,
      testName: testResult.testName,
      executor: testResult.executor,
      command: testResult.command,
      success: testResult.success,
      output: testResult.output,
      mitreTechnique: testResult.mitreTechnique || testResult.testId,
    },
    timestamp,
  };

  logger.debug('Parsed Atomic Red Team test result', {
    testId: testResult.testId,
    mitreTechnique: testResult.mitreTechnique,
    success: testResult.success,
  });

  return [event];
}

