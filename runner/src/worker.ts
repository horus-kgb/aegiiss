/**
 * BullMQ Worker for processing job queue
 * Picks up jobs from Redis queue and executes them in Docker containers
 */

import { Worker, Job as BullJob } from 'bullmq';
import { getRedisConfig, getWorkerConcurrency } from './config.js';
import { logger, logJob } from './logger.js';
import { getToolManifest, getJobContext, updateJobStatus, appendJobLog, createArtifact, createFinding } from './supabase.js';
import { parseManifest, validateParameters } from './manifest.js';
import { executeContainer, killJobContainer } from './docker.js';
import type { JobContext, ToolManifest } from './types.js';
import { parseToolOutput, getFileMimeType } from './parsers.js';

// Note: Security checks are now handled by the security/checks module
// imported dynamically above to avoid circular dependencies
import { uploadArtifactToStorage } from './storage.js';

// Redis connection config
const redisConfig = {
  host: getRedisConfig().host,
  port: getRedisConfig().port,
  password: getRedisConfig().password,
  maxRetriesPerRequest: null,
};

/**
 * Process a job from the queue
 */
async function processJob(bullJob: BullJob): Promise<void> {
  const jobId = bullJob.id as string;
  logJob(jobId, `Starting job processing`, 'info');

  try {
    // Update job status to running
    await updateJobStatus(jobId, 'running', {
      startedAt: new Date(),
      progress: 0,
    });

    // Get job context from database
    const jobData = await getJobContext(jobId);
    
    // Get tool manifest
    const manifestYaml = await getToolManifest(jobData.tool_name);
    const manifest = parseManifest(manifestYaml);

    // Validate parameters
    const validation = validateParameters(manifest, jobData.parameters as Record<string, unknown>);
    if (!validation.valid) {
      throw new Error(`Invalid parameters: ${validation.errors.join(', ')}`);
    }

    // Build job context (cast jobData to any to handle type mismatches)
    const job = jobData as any;
    const context: JobContext = {
      jobId,
      toolName: job.tool_name,
      toolManifest: manifest,
      engagementId: job.engagement_id,
      target: job.target,
      parameters: job.parameters as Record<string, unknown>,
      userId: job.created_by,
      labMode: job.engagements?.lab_mode || false,
    };

    // Perform comprehensive security check before execution
    // Import dynamically to avoid circular dependencies
    const { performComprehensiveSecurityCheck } = await import('./security/checks.js');
    const { getEngagementScope } = await import('./supabase/engagements.js');
    const { verifyAuthorizationArtifact } = await import('./authorization/artifact.js');
    const { getOrgSecretKey } = await import('./config.js');
    const { getUserProfile } = await import('./supabase.js');
    
    // Get user role for RBAC checks
    const userProfile = await getUserProfile(context.userId);
    const userRole = (userProfile?.role || 'viewer') as 'admin' | 'red' | 'blue' | 'purple' | 'viewer';
    
    const scopeYaml = await getEngagementScope(context.engagementId);
    
    // Check authorization artifact if tool requires it
    let hasValidAuthorization = false;
    if (manifest.safety.destructive || manifest.safety.requires_lab_mode) {
      const secret = getOrgSecretKey();
      const authCheck = await verifyAuthorizationArtifact(
        context.engagementId,
        context.target,
        context.toolName,
        secret
      );
      
      if (!authCheck.valid) {
        throw new Error(`Authorization artifact required: ${authCheck.reason}`);
      }
      
      hasValidAuthorization = true;
      logJob(jobId, `Authorization artifact verified for destructive tool`, 'info');
    }
    
    const securityContext = {
      userRole,
      isLabMode: context.labMode,
      hasAuthorization: hasValidAuthorization,
      userId: context.userId,
      engagementId: context.engagementId,
    };
    
    const securityCheck = performComprehensiveSecurityCheck(
      manifest,
      context.toolName,
      context.target,
      securityContext,
      scopeYaml
    );
    
    if (!securityCheck.allowed) {
      throw new Error(`Security check failed: ${securityCheck.denialReason}`);
    }

    // Execute container with network isolation
    // Egress is disabled by default (only enabled via admin approval)
    logJob(jobId, `Executing container for tool: ${manifest.name}`, 'info');
    
    // Check if egress is allowed (requires admin role + dual approval - not implemented via API)
    // For now, egress is always false for safety
    const allowEgress = false;
    
    const result = await executeContainer(
      context,
      manifest,
      async (logLine: string) => {
        await appendJobLog(jobId, logLine);
        // Update progress (simple heuristic - 1 log line = 1% progress, capped at 90%)
        const jobContext = await getJobContext(jobId);
        const currentLogs = (jobContext as any).logs || [];
        const progress = Math.min(90, currentLogs.length);
        await updateJobStatus(jobId, 'running', { progress });
      },
      allowEgress
    );

    // Upload artifacts to Supabase Storage
    logJob(jobId, `Processing ${result.artifacts.length} artifacts`, 'info');
    const uploadedArtifacts = [];
    
    for (const artifact of result.artifacts) {
      try {
        // In production, read file from volume and upload
        // For Phase 1, we'll create artifact records with placeholder paths
        // Actual file reading from Docker volume requires helper container
        
        // Compute hash if file exists (placeholder for now - would read from volume)
        const hash = artifact.hash || 'placeholder-hash';
        const size = artifact.size || 0;
        
        // Upload to storage
        const storagePath = await uploadArtifactToStorage(
          jobId,
          artifact.name,
          artifact.path, // In production: actual file buffer/stream
          artifact.mimeType || getFileMimeType(artifact.name)
        );

        // Create artifact record
        await createArtifact(jobId, {
          name: artifact.name,
          storagePath,
          sizeBytes: size,
          mimeType: artifact.mimeType || getFileMimeType(artifact.name),
          hashSha256: hash,
        });

        uploadedArtifacts.push(artifact);
      } catch (error) {
        logJob(jobId, `Failed to upload artifact ${artifact.name}: ${error}`, 'warn');
      }
    }

    // Parse outputs and create findings
    logJob(jobId, `Parsing tool outputs for findings`, 'info');
    
    // Check if this is an IDS tool that should generate telemetry
    const isIdsTool = ['suricata', 'zeek'].includes(context.toolName.toLowerCase());
    
    for (const output of manifest.output) {
      if (output.parser && uploadedArtifacts.length > 0) {
        try {
          // Find artifact matching this output
          const artifact = uploadedArtifacts.find(a => a.path === output.path);
          if (artifact) {
            const findings = await parseToolOutput(output.parser, artifact.path);
            
            // Create finding records
            for (const finding of findings) {
              await createFinding(jobId, finding);
            }
            
            logJob(jobId, `Created ${findings.length} findings from ${output.parser}`, 'info');
            
            // If this is an IDS tool, also ingest telemetry from output
            if (isIdsTool) {
              try {
                const { readFileFromVolume } = await import('./docker.js');
                const { ingestTelemetryEvents } = await import('./telemetry/ingest.js');
                
                // Import parsers based on tool
                let telemetryEvents: Array<{ source: any; eventType: string; payload: Record<string, unknown>; timestamp: Date }> = [];
                
                if (context.toolName.toLowerCase() === 'suricata') {
                  const { parseSuricataAlert } = await import('./telemetry/parsers/suricata.js');
                  // Read artifact file and parse
                  try {
                    const fileContent = await readFileFromVolume(result.volumeName, artifact.path);
                    const contentStr = fileContent.toString('utf-8');
                    const lines = contentStr.split('\n').filter(l => l.trim());
                    
                    for (const line of lines) {
                      try {
                        const events = parseSuricataAlert(line);
                        telemetryEvents.push(...events);
                      } catch (parseErr) {
                        // Skip malformed lines
                        logJob(jobId, `Failed to parse Suricata line: ${parseErr}`, 'warn');
                      }
                    }
                  } catch (fileErr) {
                    logJob(jobId, `Failed to read Suricata artifact: ${fileErr}`, 'warn');
                  }
                } else if (context.toolName.toLowerCase() === 'zeek') {
                  const { parseZeekLog } = await import('./telemetry/parsers/zeek.js');
                  try {
                    const fileContent = await readFileFromVolume(result.volumeName, artifact.path);
                    const contentStr = fileContent.toString('utf-8');
                    const events = parseZeekLog(contentStr, 'conn');
                    telemetryEvents.push(...events);
                  } catch (fileErr) {
                    logJob(jobId, `Failed to read Zeek artifact: ${fileErr}`, 'warn');
                  }
                }
                
                // Ingest telemetry events
                if (telemetryEvents.length > 0) {
                  const telemetryIds = await ingestTelemetryEvents(
                    telemetryEvents,
                    {
                      engagementId: context.engagementId,
                      jobId,
                    }
                  );
                  logJob(jobId, `Ingested ${telemetryIds.length} telemetry events from ${context.toolName}`, 'info');
                }
              } catch (telemetryErr) {
                logJob(jobId, `Failed to ingest telemetry from ${context.toolName}: ${telemetryErr}`, 'warn');
              }
            }
          }
        } catch (error) {
          logJob(jobId, `Failed to parse ${output.parser} output: ${error}`, 'warn');
        }
      }
    }

    // Mark job as completed
    await updateJobStatus(jobId, 'completed', {
      progress: 100,
      completedAt: new Date(),
    });

    logJob(jobId, `Job completed successfully`, 'info');
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logJob(jobId, `Job failed: ${errorMessage}`, 'error');

    // Update job status
    await updateJobStatus(jobId, 'failed', {
      completedAt: new Date(),
    });

    // Append error to logs
    await appendJobLog(jobId, `[ERROR] ${errorMessage}`);

    throw error; // Re-throw to mark job as failed in queue
  }
}

/**
 * Create BullMQ worker instance
 */
export function createWorker() {
  const worker = new Worker(
    'aegis-jobs',
    async (bullJob: BullJob) => {
      await processJob(bullJob);
    },
    {
      connection: redisConfig,
      concurrency: getWorkerConcurrency(),
      removeOnComplete: {
        age: 24 * 3600, // Keep completed jobs for 24 hours
        count: 1000, // Keep last 1000 completed jobs
      },
      removeOnFail: {
        age: 7 * 24 * 3600, // Keep failed jobs for 7 days
        count: 1000, // Keep last 1000 failed jobs
      },
    }
  );

  // Worker event handlers
  worker.on('completed', (job) => {
    logJob(job.id as string, 'Job completed in queue', 'info');
  });

  worker.on('failed', (job, err) => {
    logJob(job?.id as string, `Job failed in queue: ${err.message}`, 'error');
  });

  worker.on('error', (err) => {
    logger.error(`Worker error: ${err.message}`, { error: err });
  });

  logger.info('BullMQ worker started', {
    queue: 'aegis-jobs',
    concurrency: getWorkerConcurrency(),
  });

  return worker;
}

/**
 * Kill a running job (called from API)
 */
export async function killJob(jobId: string): Promise<void> {
  logJob(jobId, 'Kill requested', 'warn');
  
  try {
    // Kill Docker container
    await killJobContainer(jobId);
    
    // Update job status
    await updateJobStatus(jobId, 'cancelled', {
      completedAt: new Date(),
    });
    
    await appendJobLog(jobId, '[INFO] Job killed by user');
    
    logJob(jobId, 'Job killed successfully', 'info');
  } catch (error) {
    logJob(jobId, `Failed to kill job: ${error}`, 'error');
    throw error;
  }
}

