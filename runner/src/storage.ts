/**
 * Supabase Storage integration
 * Handles artifact uploads to Supabase Storage buckets
 */

import { supabase } from './supabase.js';
import { getStorageBucket } from './config.js';
import { logger } from './logger.js';

/**
 * Upload artifact file to Supabase Storage
 * Returns the storage path for the uploaded file
 */
export async function uploadArtifactToStorage(
  jobId: string,
  fileName: string,
  fileContent: Buffer,
  mimeType: string
): Promise<string> {
  const bucket = getStorageBucket();
  const storagePath = `${jobId}/${fileName}`;

  try {
    // Upload to Supabase Storage
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(storagePath, fileContent, {
        contentType: mimeType,
        upsert: true,
      });

    if (error) {
      throw new Error(`Storage upload failed: ${error.message}`);
    }

    logger.info(`Uploaded artifact: ${storagePath}`, { jobId, fileName, size: fileContent.length });
    
    return storagePath;
  } catch (error) {
    logger.error(`Failed to upload artifact ${fileName}: ${error}`);
    throw error;
  }
}

/**
 * Get signed URL for artifact download
 */
export async function getArtifactUrl(storagePath: string, expiresIn: number = 3600): Promise<string> {
  const bucket = getStorageBucket();
  
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(storagePath, expiresIn);

  if (error || !data) {
    throw new Error(`Failed to create signed URL: ${error?.message || 'Unknown error'}`);
  }

  return data.signedUrl;
}

/**
 * Delete artifact from storage
 */
export async function deleteArtifact(storagePath: string): Promise<void> {
  const bucket = getStorageBucket();
  
  const { error } = await supabase.storage
    .from(bucket)
    .remove([storagePath]);

  if (error) {
    logger.warn(`Failed to delete artifact ${storagePath}: ${error.message}`);
    // Don't throw - cleanup is best effort
  }
}

