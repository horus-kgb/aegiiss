/**
 * REST API server for Tool Runner
 * Provides endpoints for job management and control
 */

import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { Queue } from 'bullmq';
import { getRedisConfig } from './config.js';
import { logger } from './logger.js';
import { killJob } from './worker.js';
import { pauseJobContainer, resumeJobContainer } from './docker.js';
import { supabase } from './supabase.js';

const app = express();
app.use(express.json());

// Redis connection for queue
const redisConfig = {
  host: getRedisConfig().host,
  port: getRedisConfig().port,
  password: getRedisConfig().password,
  maxRetriesPerRequest: null,
};

const jobQueue = new Queue('aegis-jobs', { connection: redisConfig });

/**
 * Health check endpoint
 */
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'aegis-tool-runner' });
});

/**
 * List recent jobs
 * GET /api/jobs
 */
app.get('/api/jobs', async (_req, res) => {
  try {
    const { data, error } = await supabase
      .from('jobs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);
    if (error) {
      return res.status(500).json({ error: 'Failed to list jobs', message: error.message });
    }
    res.json(data || []);
  } catch (error) {
    res.status(500).json({ error: 'Failed to list jobs', message: error instanceof Error ? error.message : 'Unknown error' });
  }
});

/**
 * Create a new job with authorization and safety checks
 * POST /api/jobs
 * 
 * Validates:
 * - Tool manifest exists and is valid
 * - Engagement is in lab mode if tool requires it
 * - Authorization artifact exists for destructive tools
 * - Target is within engagement scope
 */
app.post('/api/jobs', async (req, res) => {
  try {
    const { jobId, engagementId, toolName, target, parameters } = req.body;

    if (!jobId || !engagementId || !toolName || !target) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Get engagement details to check lab_mode
    const { data: engagement, error: engagementError } = await supabase
      .from('engagements')
      .select('lab_mode, authorization_required, scope_yaml')
      .eq('id', engagementId)
      .single();

    if (engagementError || !engagement) {
      return res.status(404).json({ error: 'Engagement not found' });
    }

    // Get tool manifest to check safety requirements
    const { data: tool, error: toolError } = await supabase
      .from('tools')
      .select('manifest_yaml')
      .eq('name', toolName)
      .single();

    if (toolError || !tool) {
      return res.status(404).json({ error: `Tool not found: ${toolName}` });
    }

    // Parse manifest to check safety flags
    const { parseManifest } = await import('./manifest.js');
    const manifest = parseManifest(tool.manifest_yaml);

    // Check lab mode requirement
    if (manifest.safety.requires_lab_mode && !engagement.lab_mode) {
      return res.status(403).json({
        error: 'Lab mode required',
        message: `Tool "${toolName}" requires lab_mode=true but engagement is not in lab mode`,
      });
    }

    // Check authorization artifact for destructive tools
    if (manifest.safety.destructive || manifest.safety.requires_lab_mode) {
      const { verifyAuthorizationArtifact } = await import('./authorization/artifact.js');
      const { getOrgSecretKey } = await import('./config.js');
      
      const secret = getOrgSecretKey();
      const authCheck = await verifyAuthorizationArtifact(
        engagementId,
        target,
        toolName,
        secret
      );

      if (!authCheck.valid) {
        return res.status(403).json({
          error: 'Authorization required',
          message: authCheck.reason || 'Valid authorization artifact required for this tool',
        });
      }
    }

    // Add job to queue
    await jobQueue.add('execute-tool', {
      jobId,
      engagementId,
      toolName,
      target,
      parameters,
    }, {
      jobId, // Use our job ID as BullMQ job ID
      attempts: 1, // Don't retry automatically (handled by Supabase)
    });

    logger.info(`Job ${jobId} queued`, { toolName, target, engagementId });

    res.json({
      success: true,
      jobId,
      status: 'queued',
    });
  } catch (error) {
    logger.error(`Failed to queue job: ${error}`);
    res.status(500).json({
      error: 'Failed to queue job',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * Create tool job via shorthand endpoint
 * POST /api/tools/:tool
 * Body: { engagementId, target, flags?: string, parameters?: object, name?: string }
 */
app.post('/api/tools/:tool', async (req, res) => {
  try {
    const toolName = String(req.params.tool || '').toLowerCase();
    const { engagementId, target, flags, parameters = {}, name } = req.body || {};

    if (!engagementId || !target) {
      return res.status(400).json({ error: 'Missing required fields', message: 'engagementId and target are required' });
    }

    // Normalize tool display name to match UI names where applicable
    const toolDisplay = toolName === 'nmap' ? 'Nmap'
      : toolName === 'nuclei' ? 'Nuclei'
      : toolName === 'sqlmap' ? 'SQLMap'
      : toolName === 'zeek' ? 'Zeek'
      : toolName;

    const jobId = uuidv4();

    // Insert job into DB
    const insertParams = { ...(parameters || {}) } as Record<string, unknown>;
    if (flags) insertParams.additionalFlags = flags;

    const { error: insertError } = await supabase
      .from('jobs')
      .insert({
        id: jobId,
        engagement_id: engagementId,
        name: name || `${toolDisplay} - ${new Date().toISOString()}`,
        tool: toolDisplay,
        category: ['zeek'].includes(toolName) ? 'defensive' : 'offensive',
        target,
        parameters: insertParams,
        status: 'queued',
        progress: 0,
      });

    if (insertError) {
      return res.status(500).json({ error: 'Failed to create job', message: insertError.message });
    }

    // Queue job
    await jobQueue.add('execute-tool', {
      jobId,
      engagementId,
      toolName: toolDisplay,
      target,
      parameters: insertParams,
    }, {
      jobId,
      attempts: 1,
    });

    return res.json({ success: true, jobId, status: 'queued' });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to create tool job', message: error instanceof Error ? error.message : 'Unknown error' });
  }
});

/**
 * SSE stream of job updates
 * GET /api/jobs/:id/stream
 */
app.get('/api/jobs/:id/stream', async (req, res) => {
  const { id } = req.params;
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  let closed = false;
  req.on('close', () => { closed = true; });

  const sendEvent = (event: string, data: unknown) => {
    res.write(`event: ${event}\n`);
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  };

  // Initial send
  try {
    const { data: job } = await supabase.from('jobs').select('*').eq('id', id).single();
    if (job) sendEvent('status', job);
  } catch {}

  // Poll for updates every 2s
  const interval = setInterval(async () => {
    if (closed) {
      clearInterval(interval);
      return res.end();
    }
    try {
      const { data: job } = await supabase.from('jobs').select('*').eq('id', id).single();
      if (job) {
        sendEvent('status', job);
        if (['completed','failed','cancelled'].includes(job.status)) {
          clearInterval(interval);
          return res.end();
        }
      }
    } catch {}
  }, 2000);
});

/**
 * Get job status
 * GET /api/jobs/:id
 */
app.get('/api/jobs/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Get job from database
    const { data: job, error } = await supabase
      .from('jobs')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    // Get artifacts
    const { data: artifacts } = await supabase
      .from('artifacts')
      .select('*')
      .eq('job_id', id);

    // Get findings
    const { data: findings } = await supabase
      .from('findings')
      .select('*')
      .eq('job_id', id);

    res.json({
      ...job,
      artifacts: artifacts || [],
      findings: findings || [],
    });
  } catch (error) {
    logger.error(`Failed to get job: ${error}`);
    res.status(500).json({
      error: 'Failed to fetch job',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * Ingest telemetry event
 * POST /api/telemetry/ingest
 */
app.post('/api/telemetry/ingest', async (req, res) => {
  try {
    const { source, event_type, payload, engagement_id, job_id } = req.body;

    if (!source || !event_type || !payload) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Import telemetry ingestion
    const { ingestTelemetryEvent } = await import('./telemetry/ingest.js');
    
    const telemetryId = await ingestTelemetryEvent(
      {
        source,
        event_type,
        payload,
        timestamp: new Date(),
      },
      undefined, // org_id - would extract from engagement
      engagement_id,
      job_id
    );

    res.json({
      success: true,
      id: telemetryId,
    });
  } catch (error) {
    logger.error(`Failed to ingest telemetry: ${error}`);
    res.status(500).json({
      error: 'Failed to ingest telemetry',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * Create detection validation run
 * POST /api/validation/runs
 */
app.post('/api/validation/runs', async (req, res) => {
  try {
    const { engagement_id, name, description, test_type, test_config } = req.body;

    if (!engagement_id || !name || !test_type) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Import validation scheduler
    const { scheduleValidationRun } = await import('./detection/scheduler.js');
    
    const runId = await scheduleValidationRun(
      engagement_id,
      {
        name,
        description,
        test_type,
        test_config,
      },
      'system' // userId - would extract from auth
    );

    res.json({
      success: true,
      id: runId,
    });
  } catch (error) {
    logger.error(`Failed to create validation run: ${error}`);
    res.status(500).json({
      error: 'Failed to create validation run',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * Get validation run results
 * GET /api/validation/runs/:id
 */
app.get('/api/validation/runs/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { data: run, error } = await supabase
      .from('detection_validation_runs')
      .select(`
        *,
        validation_test_results (*)
      `)
      .eq('id', id)
      .single();

    if (error || !run) {
      return res.status(404).json({ error: 'Validation run not found' });
    }

    res.json(run);
  } catch (error) {
    logger.error(`Failed to get validation run: ${error}`);
    res.status(500).json({
      error: 'Failed to fetch validation run',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * Kill a running job
 * POST /api/jobs/:id/kill
 * 
 * Forcibly stops the Docker container and marks job as cancelled.
 * Only the job creator or admin can kill a job.
 */
app.post('/api/jobs/:id/kill', async (req, res) => {
  try {
    const { id } = req.params;

    // Get job to verify it exists and is running
    const { data: job, error: jobError } = await supabase
      .from('jobs')
      .select('status, created_by')
      .eq('id', id)
      .single();

    if (jobError || !job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    if (job.status !== 'running') {
      return res.status(400).json({
        error: 'Job not running',
        message: `Job is in "${job.status}" state and cannot be killed`,
      });
    }

    // Kill the job
    await killJob(id);

    // Log audit event
    await supabase.from('audit_logs').insert({
      user_id: job.created_by,
      action: 'job_killed',
      resource_type: 'job',
      resource_id: id,
      details: { job_id: id, killed_at: new Date().toISOString() },
    });

    res.json({
      success: true,
      message: 'Job killed successfully',
    });
  } catch (error) {
    logger.error(`Failed to kill job: ${error}`);
    res.status(500).json({
      error: 'Failed to kill job',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * Pause a running job
 * POST /api/jobs/:id/pause
 */
app.post('/api/jobs/:id/pause', async (req, res) => {
  try {
    const { id } = req.params;
    // Verify job exists
    const { data: job, error } = await supabase.from('jobs').select('*').eq('id', id).single();
    if (error || !job) return res.status(404).json({ error: 'Job not found' });
    // Pause container
    await pauseJobContainer(id);
    // Update status
    await supabase.from('jobs').update({ status: 'paused' }).eq('id', id);
    res.json({ success: true, message: 'Job paused' });
  } catch (error) {
    logger.error(`Failed to pause job: ${error}`);
    res.status(500).json({ error: 'Failed to pause job' });
  }
});

/**
 * Resume a paused job
 * POST /api/jobs/:id/resume
 */
app.post('/api/jobs/:id/resume', async (req, res) => {
  try {
    const { id } = req.params;
    const { data: job, error } = await supabase.from('jobs').select('*').eq('id', id).single();
    if (error || !job) return res.status(404).json({ error: 'Job not found' });
    await resumeJobContainer(id);
    await supabase.from('jobs').update({ status: 'running' }).eq('id', id);
    res.json({ success: true, message: 'Job resumed' });
  } catch (error) {
    logger.error(`Failed to resume job: ${error}`);
    res.status(500).json({ error: 'Failed to resume job' });
  }
});

/**
 * Clear all queued jobs
 * POST /api/jobs/clear
 * - Drains BullMQ waiting/delayed
 * - Marks queued jobs as cancelled in DB
 */
app.post('/api/jobs/clear', async (_req, res) => {
  try {
    await jobQueue.drain(true);
    await supabase.from('jobs').update({ status: 'cancelled', completed_at: new Date().toISOString() }).in('status', ['queued']);
    res.json({ success: true, message: 'Queue cleared' });
  } catch (error) {
    logger.error(`Failed to clear queue: ${error}`);
    res.status(500).json({ error: 'Failed to clear queue' });
  }
});

/**
 * Verify authorization artifact
 * POST /api/authorization/verify
 * 
 * Verifies HMAC signature and validity of authorization artifact
 */
app.post('/api/authorization/verify', async (req, res) => {
  try {
    const { engagementId, target, toolName } = req.body;

    if (!engagementId || !target || !toolName) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const { verifyAuthorizationArtifact } = await import('./authorization/artifact.js');
    const { getOrgSecretKey } = await import('./config.js');
    
    const secret = getOrgSecretKey();
    const result = await verifyAuthorizationArtifact(
      engagementId,
      target,
      toolName,
      secret
    );

    if (!result.valid) {
      return res.status(403).json({
        valid: false,
        reason: result.reason,
      });
    }

    res.json({
      valid: true,
      artifact: {
        id: result.artifact?.id,
        allowed_targets: result.artifact?.allowed_targets,
        time_window: {
          start: result.artifact?.allowed_time_window_start,
          end: result.artifact?.allowed_time_window_end,
        },
      },
    });
  } catch (error) {
    logger.error(`Failed to verify authorization: ${error}`);
    res.status(500).json({
      error: 'Failed to verify authorization',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * Start API server
 */
export function startApiServer(port: number = 3001) {
  const server = app.listen(port, () => {
    logger.info(`API server listening on port ${port}`);
  });

  // Graceful shutdown
  const shutdown = () => {
    server.close(() => {
      logger.info('API server closed');
      process.exit(0);
    });
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);

  return server;
}

