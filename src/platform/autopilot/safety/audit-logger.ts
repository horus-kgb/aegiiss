/**
 * Audit Logger
 * 
 * HMAC-signed audit logs for all autopilot actions.
 */

import type { AutopilotContext, AutopilotAuditLog } from '../types';
import crypto from 'crypto';

/**
 * Audit logger with HMAC signing
 */
export class AuditLogger {
  private secretKey: string;

  constructor(secretKey?: string) {
    this.secretKey = secretKey || process.env.AUTOPILOT_AUDIT_SECRET || 'change-me-in-production';
  }

  /**
   * Generate HMAC signature
   */
  private generateSignature(data: string): string {
    return crypto
      .createHmac('sha256', this.secretKey)
      .update(data)
      .digest('hex');
  }

  /**
   * Log an autopilot action
   */
  async log(
    action: string,
    context: AutopilotContext,
    details: Record<string, unknown> = {}
  ): Promise<AutopilotAuditLog> {
    const logEntry: Omit<AutopilotAuditLog, 'id' | 'signature' | 'created_at'> = {
      action,
      context,
      details,
    };

    // Generate signature
    const dataToSign = JSON.stringify({
      action,
      context,
      details,
      timestamp: new Date().toISOString(),
    });

    const signature = this.generateSignature(dataToSign);

    const auditLog: AutopilotAuditLog = {
      id: crypto.randomUUID(),
      ...logEntry,
      signature,
      created_at: new Date(),
    };

    // Store in database (would need Supabase client)
    // For now, just return the log entry
    
    // Also emit via platform actions for existing audit system
    // platform.actions.audit.log(action, { context, details, signature });

    return auditLog;
  }

  /**
   * Verify HMAC signature
   */
  verify(log: AutopilotAuditLog): boolean {
    const dataToSign = JSON.stringify({
      action: log.action,
      context: log.context,
      details: log.details,
      timestamp: log.created_at.toISOString(),
    });

    const expectedSignature = this.generateSignature(dataToSign);
    return expectedSignature === log.signature;
  }
}

