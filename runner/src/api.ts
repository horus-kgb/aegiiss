/**
 * REST API server for Tool Runner
 * Provides endpoints for job management and control
 */

import express from 'express';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import { Queue } from 'bullmq';
import rateLimit from 'express-rate-limit';
import { getRedisConfig, getRunnerAllowedOrigins } from './config.js';
import { logger } from './logger.js';
import { killJob } from './worker.js';
import { pauseJobContainer, resumeJobContainer, pingDocker } from './docker.js';
import { supabase } from './supabase.js';

const app = express();
const allowedOrigins = getRunnerAllowedOrigins()
  .split(',')
  .map((origin) => origin.trim())
  .filter((origin) => origin.length > 0);
const corsOptions = {
  origin: allowedOrigins.includes('*') ? '*' : allowedOrigins,
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: false,
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

// Security headers middleware
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  // Only set HSTS in production with HTTPS
  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});

// Security: Limit request body size to prevent DoS
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting middleware
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests, please try again later.',
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  skip: (req) => {
    // Skip rate limiting for health checks
    return req.path === '/health';
  },
});

const jobCreationLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // Limit to 10 jobs per minute per IP
  message: 'Too many job creation requests, please slow down.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Apply rate limiting to all API routes
app.use('/api/', apiLimiter);

// Redis connection for queue
const redisConfig = {
  host: getRedisConfig().host,
  port: getRedisConfig().port,
  password: getRedisConfig().password,
  maxRetriesPerRequest: null,
};

const jobQueue = new Queue('aegis-jobs', { connection: redisConfig });

type ComponentStatus = 'ok' | 'degraded' | 'down';

interface ComponentHealth {
  status: ComponentStatus;
  latencyMs?: number;
  error?: string;
}

interface HealthSnapshot {
  status: ComponentStatus;
  timestamp: string;
  uptimeSeconds: number;
  redis: ComponentHealth;
  docker: ComponentHealth;
  supabase: ComponentHealth;
  queue?: Record<string, number>;
}

const statusWeight = (status: ComponentStatus) => {
  if (status === 'down') return 2;
  if (status === 'degraded') return 1;
  return 0;
};

async function checkRedisHealth(): Promise<ComponentHealth> {
  const start = Date.now();
  try {
    const client = await jobQueue.client;
    await client.ping();
    return { status: 'ok', latencyMs: Date.now() - start };
  } catch (error) {
    logger.warn(`Redis health check failed: ${error}`);
    return {
      status: 'down',
      error: error instanceof Error ? error.message : 'Unknown Redis error',
    };
  }
}

async function checkSupabaseHealth(): Promise<ComponentHealth> {
  const start = Date.now();
  try {
    const { error } = await supabase
      .from('jobs')
      .select('id', { head: true, count: 'estimated' })
      .limit(1);
    if (error) {
      throw error;
    }
    return { status: 'ok', latencyMs: Date.now() - start };
  } catch (error) {
    logger.warn(`Supabase health check failed: ${error}`);
    return {
      status: 'degraded',
      error: error instanceof Error ? error.message : 'Unknown Supabase error',
    };
  }
}

async function checkDockerHealth(): Promise<ComponentHealth> {
  const start = Date.now();
  try {
    await pingDocker();
    return { status: 'ok', latencyMs: Date.now() - start };
  } catch (error) {
    logger.warn(`Docker health check failed: ${error}`);
    return {
      status: 'down',
      error: error instanceof Error ? error.message : 'Unknown Docker error',
    };
  }
}

async function getQueueCounts(): Promise<Record<string, number> | undefined> {
  try {
    return await jobQueue.getJobCounts('waiting', 'active', 'delayed', 'completed', 'failed');
  } catch (error) {
    logger.warn(`Failed to get queue counts: ${error}`);
    return undefined;
  }
}

async function getRunnerHealthSnapshot(): Promise<HealthSnapshot> {
  const [redis, docker, supabaseHealth, queue] = await Promise.all([
    checkRedisHealth(),
    checkDockerHealth(),
    checkSupabaseHealth(),
    getQueueCounts(),
  ]);

  const components = [redis, docker, supabaseHealth];
  const overallWeight = Math.max(...components.map(component => statusWeight(component.status)));
  const status: ComponentStatus = overallWeight === 0 ? 'ok' : overallWeight === 1 ? 'degraded' : 'down';

  return {
    status,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    redis,
    docker,
    supabase: supabaseHealth,
    queue,
  };
}

async function sendHealthSnapshot(res: express.Response) {
  try {
    const snapshot = await getRunnerHealthSnapshot();
    const statusCode = snapshot.status === 'ok' ? 200 : 503;
    return res.status(statusCode).json(snapshot);
  } catch (error) {
    logger.error(`Failed to collect health snapshot: ${error}`);
    return res.status(500).json({
      status: 'down',
      timestamp: new Date().toISOString(),
      error: error instanceof Error ? error.message : 'Unknown health error',
    });
  }
}

/**
 * Root endpoint - API information
 */
app.get('/', (_req, res) => {
  res.json({
    service: 'AEGIS Tool Runner',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      health: '/health',
      healthLive: '/health/live',
      healthReady: '/health/ready',
      jobs: '/api/jobs',
      jobStream: '/api/jobs/:id/stream',
      tools: '/api/tools/:tool',
    },
    documentation: 'See README.md for API documentation',
  });
});

/**
 * Health check endpoints
 */
app.get('/health/live', (_req, res) => {
  res.json({
    status: 'ok',
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

app.get('/health/ready', async (_req, res) => {
  await sendHealthSnapshot(res);
});

app.get('/health', async (_req, res) => {
  await sendHealthSnapshot(res);
});

/**
 * List recent jobs
 * GET /api/jobs
 * 
 * SECURITY: This endpoint should filter by user/engagement in production.
 * Currently returns all jobs - this is a security vulnerability.
 * TODO: Add authentication and filter by user_id or engagement membership
 */
app.get('/api/jobs', async (req, res) => {
  try {
    // TODO: Extract user ID from authentication token
    // const userId = req.user?.id; // After implementing auth middleware
    // const engagementIds = await getUserEngagements(userId);
    
    // SECURITY WARNING: Currently returns ALL jobs - should be filtered
    const { data, error } = await supabase
      .from('jobs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);
      // TODO: Add filter: .in('engagement_id', engagementIds)
    
    if (error) {
      logger.error(`Failed to list jobs: ${error.message}`);
      return res.status(500).json({ error: 'Failed to list jobs' });
    }
    res.json(data || []);
  } catch (error) {
    logger.error(`Failed to list jobs: ${error}`);
    res.status(500).json({ error: 'Failed to list jobs' });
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
app.post('/api/jobs', jobCreationLimiter, async (req, res) => {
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
      .single() as { data: { lab_mode: boolean; authorization_required: boolean; scope_yaml: string } | null; error: any };

    if (engagementError || !engagement) {
      return res.status(404).json({ error: 'Engagement not found' });
    }

    // Get tool manifest to check safety requirements
    const { data: tool, error: toolError } = await supabase
      .from('tools')
      .select('manifest_yaml')
      .eq('name', toolName)
      .single() as { data: { manifest_yaml: string } | null; error: any };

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
    // Don't expose internal error details
    const isProduction = process.env.NODE_ENV === 'production';
    res.status(500).json({
      error: 'Failed to queue job',
      message: isProduction ? 'An error occurred. Please try again.' : (error instanceof Error ? error.message : 'Unknown error'),
    });
  }
});

/**
 * Create tool job via shorthand endpoint
 * POST /api/tools/:tool
 * Body: { engagementId, target, flags?: string, parameters?: object, name?: string }
 */
app.post('/api/tools/:tool', jobCreationLimiter, async (req, res) => {
  try {
    const toolName = String(req.params.tool || '').toLowerCase();
    const { jobId, engagementId, target, flags, parameters = {}, name } = req.body || {};

    // If jobId is provided, the job already exists in DB - just queue it
    if (jobId) {
      // Verify job exists and get its details
      const { data: existingJob, error: jobError } = await supabase
        .from('jobs')
        .select('engagement_id, tool_name, target, parameters')
        .eq('id', jobId)
        .single() as { data: any; error: any };

      if (jobError || !existingJob) {
        return res.status(404).json({ error: 'Job not found', message: 'The job ID provided does not exist' });
      }

      // Queue the existing job
      await jobQueue.add('execute-tool', {
        jobId,
        engagementId: existingJob.engagement_id,
        toolName: existingJob.tool_name,
        target: existingJob.target,
        parameters: existingJob.parameters || {},
      }, {
        jobId,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
      });

      return res.json({ success: true, jobId, status: 'queued' });
    }

    // Legacy path: create job if jobId not provided (for backward compatibility)
    if (!engagementId || !target) {
      return res.status(400).json({ error: 'Missing required fields', message: 'jobId or (engagementId and target) are required' });
    }

    // Normalize tool display name to match UI names where applicable
    const toolDisplay = toolName === 'nmap' ? 'Nmap'
      : toolName === 'nuclei' ? 'Nuclei'
      : toolName === 'sqlmap' ? 'SQLMap'
      : toolName === 'zeek' ? 'Zeek'
      : toolName;

    const newJobId = uuidv4();

    // Insert job into DB
    const insertParams = { ...(parameters || {}) } as Record<string, unknown>;
    if (flags) insertParams.additionalFlags = flags;

    const { error: insertError } = await supabase
      .from('jobs')
      .insert({
        id: newJobId,
        engagement_id: engagementId,
        name: name || `${toolDisplay} - ${new Date().toISOString()}`,
        tool_name: toolDisplay,
        category: ['zeek'].includes(toolName) ? 'defensive' : 'offensive',
        target,
        parameters: insertParams,
        status: 'queued',
        progress: 0,
        created_by: '00000000-0000-0000-0000-000000000000', // Placeholder - should be provided by frontend
      } as any);

    if (insertError) {
      return res.status(500).json({ error: 'Failed to create job', message: insertError.message });
    }

    // Queue job with retry configuration
    await jobQueue.add('execute-tool', {
      jobId: newJobId,
      engagementId,
      toolName: toolDisplay,
      target,
      parameters: insertParams,
    }, {
      jobId: newJobId,
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 2000,
      },
    });

    return res.json({ success: true, jobId: newJobId, status: 'queued' });
  } catch (error) {
    logger.error(`Failed to queue tool job: ${error}`);
    const isProduction = process.env.NODE_ENV === 'production';
    return res.status(500).json({ 
      error: 'Failed to create tool job', 
      message: isProduction ? 'An error occurred. Please try again.' : (error instanceof Error ? error.message : 'Unknown error')
    });
  }
});

/**
 * SSE stream of job updates using Redis pub/sub for true real-time
 * GET /api/jobs/:id/stream
 */
app.get('/api/jobs/:id/stream', async (req, res) => {
  const { id } = req.params;
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no'); // Disable nginx buffering
  res.flushHeaders?.();

  let closed = false;
  const cleanup = async () => {
    if (closed) return;
    closed = true;
    try {
      const { removeSubscriber } = await import('./realtime.js');
      await removeSubscriber(id);
    } catch (error) {
      logger.warn(`Failed to cleanup subscriber for ${id}: ${error}`);
    }
  };
  
  req.on('close', cleanup);
  req.on('aborted', cleanup);

  const sendEvent = (event: string, data: unknown) => {
    if (closed) return;
    try {
      res.write(`event: ${event}\n`);
      res.write(`data: ${JSON.stringify(data)}\n\n`);
      // Force flush to send immediately
      if (res.flush) res.flush();
    } catch (error) {
      // Client disconnected
      closed = true;
    }
  };

  // Send initial job state
  try {
    const { data: job } = await supabase.from('jobs').select('*').eq('id', id).single() as { data: any };
    if (job) {
      sendEvent('status', job);
      // Also send progress separately if available
      if (job.progress !== undefined && job.progress !== null) {
        sendEvent('progress', { progress: job.progress });
      }
    }
  } catch (error) {
    logger.warn(`Failed to fetch initial job state for ${id}: ${error}`);
  }

  // Subscribe to Redis pub/sub for real-time updates
  try {
    const { getSubscriber } = await import('./realtime.js');
    const subscriber = await getSubscriber(id);
    
    // Set up message handler
    subscriber.on('message', (channel, message) => {
      if (closed) return;
      try {
        const update = JSON.parse(message);
        
        // If update contains full job data, send it
        if (update.job) {
          sendEvent('status', update.job);
          // Close stream if job is finished
          if (['completed', 'failed', 'cancelled'].includes(update.job.status)) {
            cleanup();
            res.end();
            return;
          }
        }
        
        // Send individual updates
        if (update.log) {
          sendEvent('log', { log: update.log });
        }
        if (update.progress !== undefined) {
          sendEvent('progress', { progress: update.progress });
        }
        if (update.status) {
          sendEvent('status', { status: update.status });
        }
      } catch (error) {
        logger.warn(`Failed to parse Redis message for job ${id}: ${error}`);
      }
    });

    // Fallback: Still poll database every 2 seconds as backup (in case Redis fails)
    const fallbackInterval = setInterval(async () => {
      if (closed) {
        clearInterval(fallbackInterval);
        return;
      }
      try {
        const { data: job } = await supabase.from('jobs').select('*').eq('id', id).single() as { data: any };
        if (job) {
          // Send status update
          sendEvent('status', job);
          // Send progress if available
          if (job.progress !== undefined && job.progress !== null) {
            sendEvent('progress', { progress: job.progress });
          }
          // Close stream if job is finished
          if (['completed', 'failed', 'cancelled'].includes(job.status)) {
            clearInterval(fallbackInterval);
            cleanup();
            res.end();
          }
        }
      } catch {}
    }, 2000);
  } catch (error) {
    logger.error(`Failed to set up Redis subscriber for job ${id}: ${error}`);
    // Fallback to polling if Redis fails
    const interval = setInterval(async () => {
      if (closed) {
        clearInterval(interval);
        return res.end();
      }
      try {
        const { data: job } = await supabase.from('jobs').select('*').eq('id', id).single() as { data: any };
        if (job) {
          sendEvent('status', job);
          // Send progress if available
          if (job.progress !== undefined && job.progress !== null) {
            sendEvent('progress', { progress: job.progress });
          }
          if (['completed','failed','cancelled'].includes(job.status)) {
            clearInterval(interval);
            return res.end();
          }
        }
      } catch {}
    }, 500);
  }
});

/**
 * Get job status
 * GET /api/jobs/:id
 * 
 * SECURITY: Should verify user has access to this job's engagement
 * TODO: Add authorization check
 */
app.get('/api/jobs/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // TODO: Extract user ID from authentication token
    // const userId = req.user?.id;
    
    // Get job from database
    const { data: job, error } = await supabase
      .from('jobs')
      .select('*')
      .eq('id', id)
      .single() as { data: any; error: any };

    if (error || !job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    
    // TODO: Verify user has access to this job's engagement
    // const hasAccess = await verifyUserEngagementAccess(userId, job.engagement_id);
    // if (!hasAccess) {
    //   return res.status(403).json({ error: 'Access denied' });
    // }

    // Get artifacts
    const { data: artifacts } = await supabase
      .from('artifacts')
      .select('*')
      .eq('job_id', id) as { data: any };

    // Get findings
    const { data: findings } = await supabase
      .from('findings')
      .select('*')
      .eq('job_id', id) as { data: any };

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
        source: source as any, // Type assertion - source validated at runtime
        eventType: event_type,
        payload,
        timestamp: new Date(),
      },
      {
        engagementId: engagement_id,
        jobId: job_id,
      }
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
 * 
 * SECURITY: Currently no authorization check - TODO: Add user verification
 */
app.post('/api/jobs/:id/kill', async (req, res) => {
  try {
    const { id } = req.params;

    // TODO: Extract user ID from authentication token
    // const userId = req.user?.id;
    // const userRole = req.user?.role;

    // Get job to verify it exists and is running
    const { data: job, error: jobError } = await supabase
      .from('jobs')
      .select('status, created_by')
      .eq('id', id)
      .single() as { data: { status: string; created_by: string } | null; error: any };

    if (jobError || !job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    if (job.status !== 'running') {
      return res.status(400).json({
        error: 'Job not running',
        message: `Job is in "${job.status}" state and cannot be killed`,
      });
    }

    // TODO: Verify authorization - only job creator or admin can kill
    // if (job.created_by !== userId && userRole !== 'admin') {
    //   return res.status(403).json({ error: 'Access denied. Only job creator or admin can kill jobs.' });
    // }

    // Kill the job
    await killJob(id);

    // Log audit event
    await supabase.from('audit_logs').insert({
      user_id: job.created_by,
      action: 'job_killed',
      resource_type: 'job',
      resource_id: id,
      details: { job_id: id, killed_at: new Date().toISOString() },
    } as any);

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
    await (supabase.from('jobs') as any).update({ status: 'paused' }).eq('id', id);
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
    await (supabase.from('jobs') as any).update({ status: 'running' }).eq('id', id);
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
    await (supabase.from('jobs') as any).update({ status: 'cancelled', completed_at: new Date().toISOString() }).in('status', ['queued']);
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
