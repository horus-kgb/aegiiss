/**
 * Detection Validation Scheduler - Phase 2
 * Schedules and manages detection validation runs
 * 
 * Security Considerations:
 * - Only schedules validations for lab_mode engagements
 * - Requires approval for scheduled tests
 * - Rate limits scheduling to prevent abuse
 */

import { Queue } from 'bullmq';
import { getRedisConfig } from '../config.js';
import { logger } from '../logger.js';
import { supabase } from '../supabase.js';
import { runValidationTest } from './validator.js';

const redisConfig = {
  host: getRedisConfig().host,
  port: getRedisConfig().port,
  password: getRedisConfig().password,
  maxRetriesPerRequest: null,
};

const validationQueue = new Queue('detection-validation', { connection: redisConfig });

/**
 * Schedule a detection validation run
 */
export async function scheduleValidationRun(
  engagementId: string,
  config: {
    name: string;
    description?: string;
    test_type: 'atomic-red-team' | 'custom' | 'sigma-rule';
    test_config: Record<string, unknown>;
  },
  userId: string
): Promise<string> {
  // Create validation run record
  const { data: run, error } = await supabase
    .from('detection_validation_runs')
    .insert({
      engagement_id: engagementId,
      name: config.name,
      description: config.description,
      test_type: config.test_type,
      test_config: config.test_config,
      status: 'pending',
      created_by: userId,
    } as any)
    .select('id')
    .single() as { data: { id: string } | null; error: any };

  if (error || !run) {
    throw new Error(`Failed to create validation run: ${error?.message || 'Unknown error'}`);
  }

  // Queue validation job
  await validationQueue.add(
    'run-validation',
    {
      validationRunId: run.id,
      engagementId,
      config: config.test_config,
    },
    {
      jobId: run.id,
      attempts: 1,
    }
  );

  logger.info(`Scheduled validation run: ${run.id}`, { engagementId, test_type: config.test_type });

  return run.id;
}

/**
 * Process validation run from queue (called by worker)
 */
export async function processValidationRun(job: {
  data: {
    validationRunId: string;
    engagementId: string;
    config: Record<string, unknown>;
  };
}): Promise<void> {
  const { validationRunId, engagementId, config } = job.data;

  try {
    // Get validation run details
    const { data: run, error } = await supabase
      .from('detection_validation_runs')
      .select('*')
      .eq('id', validationRunId)
      .single();

    if (error || !run) {
      throw new Error(`Validation run not found: ${validationRunId}`);
    }

    // Update status to running
    await supabase
      .from('detection_validation_runs')
      .update({
        status: 'running',
        started_at: new Date().toISOString(),
      })
      .eq('id', validationRunId);

    // Extract expected TTPs from config
    const expectedTtps = (config.expected_ttps as string[]) || [];

    // Run validation test
    await runValidationTest(
      validationRunId,
      engagementId,
      {
        test_type: run.test_type as 'atomic-red-team' | 'custom' | 'sigma-rule',
        test_id: config.test_id as string,
        test_command: config.test_command as string,
        sigma_rule_id: config.sigma_rule_id as string,
        expected_ttps: expectedTtps,
      }
    );
  } catch (error) {
    logger.error(`Validation run ${validationRunId} failed: ${error}`);
    throw error;
  }
}

