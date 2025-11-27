/**
 * Authorization Artifact Verification Service
 * Validates HMAC signatures and authorization artifacts before tool execution
 * 
 * This module implements the safety requirement that all destructive/lab-mode
 * tools must have a valid, signed authorization artifact before execution.
 */

import crypto from 'crypto';
import { supabase } from '../supabase.js';
import { logger } from '../logger.js';
import { getSupabaseServiceKey } from '../config.js';

/**
 * Authorization artifact record from database
 */
export interface AuthorizationArtifact {
  id: string;
  engagement_id: string;
  approver_user_id: string;
  approver_signature: string;
  signature_algorithm: string;
  allowed_targets: string[];
  allowed_time_window_start: Date;
  allowed_time_window_end: Date;
  allowed_tools: string[] | null;
  consent_file_path: string | null;
  consent_file_hash: string | null;
  metadata: Record<string, unknown>;
  created_at: Date;
}

/**
 * Verification result for authorization artifact
 */
export interface VerificationResult {
  valid: boolean;
  reason?: string;
  artifact?: AuthorizationArtifact;
}

/**
 * Generate HMAC signature for authorization artifact
 * 
 * Signature includes: engagement_id, approver_user_id, allowed_targets,
 * time_window, and organization secret to prevent tampering.
 * 
 * @param engagementId - Engagement ID
 * @param approverUserId - User ID of approver
 * @param allowedTargets - Array of allowed targets
 * @param timeWindowStart - Start of allowed time window
 * @param timeWindowEnd - End of allowed time window
 * @param secret - HMAC secret (from env var ORG_SECRET_KEY)
 * @returns HMAC-SHA256 signature in hex format
 */
export function generateAuthorizationSignature(
  engagementId: string,
  approverUserId: string,
  allowedTargets: string[],
  timeWindowStart: Date,
  timeWindowEnd: Date,
  secret: string
): string {
  const payload = JSON.stringify({
    engagement_id: engagementId,
    approver_user_id: approverUserId,
    allowed_targets: allowedTargets.sort(), // Sort for consistency
    time_window_start: timeWindowStart.toISOString(),
    time_window_end: timeWindowEnd.toISOString(),
  });

  const hmac = crypto.createHmac('sha256', secret);
  hmac.update(payload);
  return hmac.digest('hex');
}

/**
 * Verify HMAC signature of authorization artifact
 * 
 * @param artifact - Authorization artifact to verify
 * @param secret - HMAC secret (must match the one used for generation)
 * @returns true if signature is valid
 */
export function verifyAuthorizationSignature(
  artifact: AuthorizationArtifact,
  secret: string
): boolean {
  const expectedSignature = generateAuthorizationSignature(
    artifact.engagement_id,
    artifact.approver_user_id,
    artifact.allowed_targets,
    artifact.allowed_time_window_start,
    artifact.allowed_time_window_end,
    secret
  );

  // Ensure both buffers are the same length for timingSafeEqual
  const signatureBuffer = Buffer.from(artifact.approver_signature, 'hex');
  const expectedBuffer = Buffer.from(expectedSignature, 'hex');
  
  if (signatureBuffer.length !== expectedBuffer.length) {
    return false; // Different lengths = invalid signature
  }
  
  return crypto.timingSafeEqual(signatureBuffer, expectedBuffer);
}

/**
 * Check if target is within allowed targets list
 * 
 * Supports IP addresses, CIDR ranges, and hostnames.
 * 
 * @param target - Target to check (IP, hostname, or URL)
 * @param allowedTargets - Array of allowed targets/CIDRs
 * @returns true if target is allowed
 */
export function isTargetAllowed(
  target: string,
  allowedTargets: string[]
): boolean {
  // Extract IP/hostname from target (handle URLs)
  const targetHost = extractHostFromTarget(target);
  
  for (const allowed of allowedTargets) {
    // Exact match
    if (allowed === targetHost) {
      return true;
    }
    
    // CIDR range check
    if (allowed.includes('/')) {
      if (isIpInCidr(targetHost, allowed)) {
        return true;
      }
    }
    
    // Wildcard hostname match (e.g., *.example.com)
    if (allowed.startsWith('*.')) {
      const domain = allowed.substring(2);
      if (targetHost.endsWith(domain)) {
        return true;
      }
    }
  }
  
  return false;
}

/**
 * Extract hostname/IP from target string (handles URLs)
 */
function extractHostFromTarget(target: string): string {
  // Remove protocol if present
  const withoutProtocol = target.replace(/^https?:\/\//, '');
  // Remove path/query if present
  const hostOnly = withoutProtocol.split('/')[0].split('?')[0];
  return hostOnly.toLowerCase();
}

/**
 * Check if IP address is within CIDR range
 */
function isIpInCidr(ip: string, cidr: string): boolean {
  try {
    const [cidrIp, prefixLength] = cidr.split('/');
    const mask = parseInt(prefixLength, 10);
    
    const ipToInt = (ipStr: string): number => {
      return ipStr.split('.').reduce((acc, octet) => (acc << 8) + parseInt(octet, 10), 0) >>> 0;
    };
    
    const targetInt = ipToInt(ip);
    const cidrInt = ipToInt(cidrIp);
    const maskInt = (0xffffffff << (32 - mask)) >>> 0;
    
    return (targetInt & maskInt) === (cidrInt & maskInt);
  } catch {
    return false;
  }
}

/**
 * Verify authorization artifact for a job execution
 * 
 * Checks:
 * 1. Artifact exists and is valid
 * 2. HMAC signature is correct
 * 3. Current time is within allowed time window
 * 4. Target is in allowed targets list
 * 5. Tool is in allowed tools list (if specified)
 * 
 * @param engagementId - Engagement ID
 * @param target - Target IP/hostname/URL
 * @param toolName - Tool name being executed
 * @param secret - HMAC secret (from env)
 * @returns Verification result
 */
export async function verifyAuthorizationArtifact(
  engagementId: string,
  target: string,
  toolName: string,
  secret: string
): Promise<VerificationResult> {
  try {
    // Get active authorization artifacts for this engagement
    const now = new Date();
    const { data: artifacts, error } = await supabase
      .from('authorization_artifacts')
      .select('*')
      .eq('engagement_id', engagementId)
      .gte('allowed_time_window_end', now.toISOString())
      .lte('allowed_time_window_start', now.toISOString())
      .order('created_at', { ascending: false })
      .limit(1);

    if (error) {
      logger.error(`Failed to fetch authorization artifacts: ${error.message}`);
      return { valid: false, reason: 'Database error' };
    }

    if (!artifacts || artifacts.length === 0) {
      return {
        valid: false,
        reason: 'No active authorization artifact found for this engagement',
      };
    }

    const artifact = artifacts[0] as AuthorizationArtifact;

    // Verify HMAC signature
    if (!verifyAuthorizationSignature(artifact, secret)) {
      logger.warn(`Invalid authorization signature for artifact ${artifact.id}`);
      return { valid: false, reason: 'Invalid authorization signature' };
    }

    // Check time window
    const windowStart = new Date(artifact.allowed_time_window_start);
    const windowEnd = new Date(artifact.allowed_time_window_end);
    
    if (now < windowStart || now > windowEnd) {
      return {
        valid: false,
        reason: `Current time is outside allowed window (${windowStart.toISOString()} - ${windowEnd.toISOString()})`,
      };
    }

    // Check target is allowed
    if (!isTargetAllowed(target, artifact.allowed_targets)) {
      return {
        valid: false,
        reason: `Target "${target}" is not in allowed targets list`,
      };
    }

    // Check tool is allowed (if specific tools are specified)
    if (artifact.allowed_tools && artifact.allowed_tools.length > 0) {
      if (!artifact.allowed_tools.includes(toolName)) {
        return {
          valid: false,
          reason: `Tool "${toolName}" is not in allowed tools list`,
        };
      }
    }

    return { valid: true, artifact };
  } catch (error) {
    logger.error(`Authorization verification error: ${error}`);
    return {
      valid: false,
      reason: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Create a new authorization artifact (admin/approver only)
 * 
 * @param engagementId - Engagement ID
 * @param approverUserId - User ID of approver
 * @param allowedTargets - Allowed targets
 * @param timeWindowStart - Start of time window
 * @param timeWindowEnd - End of time window
 * @param allowedTools - Optional: specific tools allowed
 * @param consentFilePath - Optional: path to consent file in storage
 * @param secret - HMAC secret
 * @returns Created artifact ID
 */
export async function createAuthorizationArtifact(
  engagementId: string,
  approverUserId: string,
  allowedTargets: string[],
  timeWindowStart: Date,
  timeWindowEnd: Date,
  allowedTools: string[] | null = null,
  consentFilePath: string | null = null,
  secret: string
): Promise<string> {
  const signature = generateAuthorizationSignature(
    engagementId,
    approverUserId,
    allowedTargets,
    timeWindowStart,
    timeWindowEnd,
    secret
  );

  const { data, error } = await supabase
    .from('authorization_artifacts')
    .insert({
      engagement_id: engagementId,
      approver_user_id: approverUserId,
      approver_signature: signature,
      signature_algorithm: 'HMAC-SHA256',
      allowed_targets: allowedTargets,
      allowed_time_window_start: timeWindowStart.toISOString(),
      allowed_time_window_end: timeWindowEnd.toISOString(),
      allowed_tools: allowedTools,
      consent_file_path: consentFilePath,
    } as any)
    .select('id')
    .single();

  if (error || !data) {
    throw new Error(`Failed to create authorization artifact: ${error?.message || 'Unknown error'}`);
  }

  const artifactId = (data as any)?.id;
  if (!artifactId) {
    throw new Error('Failed to get authorization artifact ID');
  }

  logger.info(`Created authorization artifact ${artifactId} for engagement ${engagementId}`);
  return artifactId;
}

