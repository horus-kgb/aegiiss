/**
 * Supabase client for Tool Runner
 * Uses service role key for full database access (required for updating jobs)
 */

import { createClient } from '@supabase/supabase-js';
import { getSupabaseUrl, getSupabaseServiceKey } from './config.js';
import type { Database } from './database.types.js';

// Create Supabase client with service role key
// This gives full access to database (bypasses RLS)
export const supabase = createClient<Database>(
  getSupabaseUrl(),
  getSupabaseServiceKey(),
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

/**
 * Update job status in database
 */
export async function updateJobStatus(
  jobId: string,
  status: 'queued' | 'running' | 'completed' | 'failed' | 'cancelled',
  updates: {
    progress?: number;
    logs?: string[];
    startedAt?: Date;
    completedAt?: Date;
  } = {}
) {
  const { error } = await supabase
    .from('jobs')
    .update({
      status,
      progress: updates.progress,
      logs: updates.logs,
      started_at: updates.startedAt?.toISOString(),
      completed_at: updates.completedAt?.toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq('id', jobId);

  if (error) {
    throw new Error(`Failed to update job status: ${error.message}`);
  }
}

/**
 * Append log line to job
 */
export async function appendJobLog(jobId: string, logLine: string) {
  // Fetch current logs, append, and update
  const { data: job, error: fetchError } = await supabase
    .from('jobs')
    .select('logs')
    .eq('id', jobId)
    .single();

  if (fetchError) {
    throw new Error(`Failed to fetch job logs: ${fetchError.message}`);
  }

  const currentLogs = (job.logs as string[]) || [];
  const updatedLogs = [...currentLogs, logLine];

  const { error } = await supabase
    .from('jobs')
    .update({ logs: updatedLogs, updated_at: new Date().toISOString() })
    .eq('id', jobId);

  if (error) {
    throw new Error(`Failed to append job log: ${error.message}`);
  }
}

/**
 * Store artifact metadata in database
 */
export async function createArtifact(
  jobId: string,
  artifact: {
    name: string;
    storagePath: string;
    sizeBytes: number;
    mimeType: string;
    hashSha256: string;
  }
) {
  const { error } = await supabase.from('artifacts').insert({
    job_id: jobId,
    name: artifact.name,
    storage_path: artifact.storagePath,
    size_bytes: artifact.sizeBytes,
    mime_type: artifact.mimeType,
    hash_sha256: artifact.hashSha256,
  });

  if (error) {
    throw new Error(`Failed to create artifact: ${error.message}`);
  }
}

/**
 * Store finding in database
 */
export async function createFinding(jobId: string, finding: {
  title: string;
  description?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: string;
  cwe?: string;
  mitre_attack?: string;
  owasp?: string;
  nist_csf?: string;
  recommended_fix?: string;
  evidence?: Record<string, unknown>;
}) {
  const { error } = await supabase.from('findings').insert({
    job_id: jobId,
    title: finding.title,
    description: finding.description,
    severity: finding.severity,
    category: finding.category,
    cwe: finding.cwe,
    mitre_attack: finding.mitre_attack,
    owasp: finding.owasp,
    nist_csf: finding.nist_csf,
    recommended_fix: finding.recommended_fix,
    evidence: finding.evidence || {},
  });

  if (error) {
    throw new Error(`Failed to create finding: ${error.message}`);
  }
}

/**
 * Get job details including engagement scope
 */
export async function getJobContext(jobId: string) {
  const { data, error } = await supabase
    .from('jobs')
    .select(`
      id,
      engagement_id,
      tool_name,
      target,
      parameters,
      created_by,
      engagements (
        id,
        scope_yaml,
        lab_mode,
        projects (org_id)
      )
    `)
    .eq('id', jobId)
    .single();

  if (error || !data) {
    throw new Error(`Failed to fetch job context: ${error?.message || 'Job not found'}`);
  }

  return data;
}

/**
 * Get tool manifest from database
 */
export async function getToolManifest(toolName: string) {
  const { data, error } = await supabase
    .from('tools')
    .select('manifest_yaml')
    .eq('name', toolName)
    .single();

  if (error || !data) {
    throw new Error(`Tool manifest not found: ${toolName}`);
  }

  return data.manifest_yaml;
}

/**
 * Get user profile including role for RBAC checks
 */
export async function getUserProfile(userId: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, role, org_id')
    .eq('user_id', userId)
    .single();

  if (error || !data) {
    // Return default viewer role if profile not found
    return { id: userId, role: 'viewer' as const, org_id: null };
  }

  return {
    id: data.id,
    role: data.role as 'admin' | 'red' | 'blue' | 'purple' | 'viewer',
    org_id: data.org_id,
  };
}

