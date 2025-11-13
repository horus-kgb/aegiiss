/**
 * @fileoverview Engagement-related Supabase operations
 * 
 * Provides functions for retrieving engagement data including scope,
 * lab mode status, and authorization requirements.
 * 
 * @module supabase/engagements
 */

import { supabase } from '../supabase.js';
import { logger } from '../logger.js';

/**
 * Retrieves the scope YAML for an engagement
 * 
 * Engagement scope defines allowed targets for security testing.
 * This is critical for preventing out-of-scope operations.
 * 
 * @param engagementId - Unique engagement identifier
 * @returns Scope YAML string, or empty string if not found
 * 
 * @throws {Error} If engagement cannot be retrieved
 */
export async function getEngagementScope(engagementId: string): Promise<string> {
  try {
    const { data, error } = await supabase
      .from('engagements')
      .select('scope_yaml')
      .eq('id', engagementId)
      .single();

    if (error || !data) {
      throw new Error(`Failed to retrieve engagement scope: ${error?.message || 'Not found'}`);
    }

    return data.scope_yaml || '';
  } catch (error) {
    logger.error('Failed to get engagement scope', {
      engagementId,
      error: error instanceof Error ? error.message : String(error),
    });
    throw error;
  }
}

/**
 * Retrieves engagement security settings
 * 
 * Returns lab mode status and authorization requirements for an engagement.
 * Used for security validation before tool execution.
 * 
 * @param engagementId - Unique engagement identifier
 * @returns Object with lab_mode and authorization_required flags
 * 
 * @throws {Error} If engagement cannot be retrieved
 */
export async function getEngagementSecuritySettings(engagementId: string): Promise<{
  labMode: boolean;
  authorizationRequired: boolean;
}> {
  try {
    const { data, error } = await supabase
      .from('engagements')
      .select('lab_mode, authorization_required')
      .eq('id', engagementId)
      .single();

    if (error || !data) {
      throw new Error(`Failed to retrieve engagement security settings: ${error?.message || 'Not found'}`);
    }

    return {
      labMode: data.lab_mode || false,
      authorizationRequired: data.authorization_required || false,
    };
  } catch (error) {
    logger.error('Failed to get engagement security settings', {
      engagementId,
      error: error instanceof Error ? error.message : String(error),
    });
    throw error;
  }
}

