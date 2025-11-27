import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface Artifact {
  id: string;
  job_id: string;
  name: string;
  storage_path: string;
  size_bytes: number;
  mime_type: string | null;
  hash_sha256: string | null;
  created_at: string;
  url?: string; // Public URL if available
}

export const useArtifacts = (jobId: string | null | undefined) => {
  return useQuery({
    queryKey: ['artifacts', jobId],
    queryFn: async () => {
      if (!jobId) return [];
      
      const { data, error } = await supabase
        .from('artifacts')
        .select('*')
        .eq('job_id', jobId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Get public URLs for artifacts stored in Supabase Storage
      const artifacts = (data || []) as Artifact[];
      
      // Try to get public URLs from storage
      // Note: Bucket name should match SUPABASE_STORAGE_BUCKET in runner config (default: 'artifacts')
      const artifactsWithUrls = await Promise.all(
        artifacts.map(async (artifact) => {
          if (artifact.storage_path) {
            try {
              // Try 'artifacts' bucket first (runner default), then fallback to 'job-artifacts'
              const buckets = ['artifacts', 'job-artifacts'];
              for (const bucket of buckets) {
                try {
                  const { data: urlData } = supabase.storage
                    .from(bucket)
                    .getPublicUrl(artifact.storage_path);
                  
                  if (urlData?.publicUrl) {
                    return { ...artifact, url: urlData.publicUrl };
                  }
                } catch (e) {
                  // Try next bucket
                  continue;
                }
              }
            } catch (e) {
              // Ignore errors getting public URL
              console.warn('Failed to get artifact URL:', e);
            }
};
          return artifact;
        })
      );
      
      return artifactsWithUrls;
    },
    enabled: !!jobId,
    refetchInterval: (query) => {
      // Poll more frequently for active jobs
      const artifacts = query.state.data as Artifact[] | undefined;
      return artifacts && artifacts.length === 0 ? 2000 : 5000; // Poll every 2s if no artifacts yet, 5s otherwise
    },
  });
};
