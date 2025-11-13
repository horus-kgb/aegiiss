import { useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { JobExecutor } from '@/lib/jobExecutor';
import { triggerExternalRunner } from '@/lib/runner';

export interface Job {
  id: string;
  engagement_id: string;
  name: string;
  tool: string;
  category: string;
  target: string;
  parameters: Record<string, unknown>;
  status: 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';
  progress: number;
  started_at: string | null;
  completed_at: string | null;
  logs: string | null;
  artifacts: unknown[];
  created_by: string;
  created_at: string;
  updated_at: string;
}

export const useJobs = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['jobs'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('jobs')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as Job[];
    },
    enabled: !!user,
    refetchInterval: 3000,
    staleTime: 1000,
  });

  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel('jobs-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'jobs' }, () => {
        queryClient.invalidateQueries({ queryKey: ['jobs'] });
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, queryClient]);

  return query;
};

export const useCreateJob = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    // Allow passing either plain jobData (backward compatible) or { jobData, options }
    mutationFn: async (
      input:
        | Omit<Job, 'id' | 'created_by' | 'created_at' | 'updated_at'>
        | {
            jobData: Omit<Job, 'id' | 'created_by' | 'created_at' | 'updated_at'>;
            options?: { background?: boolean; notifyRunner?: boolean };
          }
    ) => {
      if (!user?.id) throw new Error('User not authenticated');

      const jobData = (input as any).jobData ? (input as any).jobData : (input as any);
      const options: { background?: boolean; notifyRunner?: boolean } = (input as any).options || {};
      const runInBackground = Boolean(options.background);
      const notifyRunner = options.notifyRunner !== false; // default true

      const { data, error } = await supabase
        .from('jobs')
        .insert({
          ...jobData,
          created_by: user.id,
        })
        .select()
        .single();

      if (error) {
        // Provide more helpful error messages for common issues
        if (error.code === '23503' || error.message.includes('foreign key')) {
          throw new Error('The selected engagement does not exist. Please select a valid project with an active engagement.');
        } else if (error.code === '23505' || error.message.includes('unique')) {
          throw new Error('A job with this name already exists. Please use a different name.');
        } else if (error.message) {
          throw new Error(error.message);
        }
        throw error;
      }
      
      // Start job execution via External Runner (optional). Do not auto background unless explicitly requested.
      if (data) {
        if (notifyRunner) {
          try {
            const runnerUrl = import.meta.env.VITE_RUNNER_URL as string | undefined;
            if (runnerUrl) {
              const toolName = String(data.tool || '').toLowerCase();
              await fetch(`${runnerUrl.replace(/\/$/, '')}/api/tools/${toolName}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  engagementId: data.engagement_id,
                  target: data.target,
                  name: data.name,
                  parameters: data.parameters,
                }),
              });
            }
          } catch (e) {
            if (runInBackground) {
              executeJobInBackground(data);
            }
          }
        } else if (runInBackground) {
          // Explicit background without notifying runner
          executeJobInBackground(data);
        }
      }
      
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
    },
  });
};

export const useUpdateJob = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Job> }) => {
      const { data, error } = await supabase
        .from('jobs')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
    },
  });
};

// Background job execution
const executeJobInBackground = async (job: Job) => {
  const jobExecutor = JobExecutor.getInstance();
  
  try {
    // Update job status to running
    await supabase
      .from('jobs')
      .update({ 
        status: 'running',
        started_at: new Date().toISOString(),
        progress: 0
      })
      .eq('id', job.id);

    // Execute the job
    const result = await jobExecutor.executeJob(job.id, job.tool, job.parameters);
    
    // Persist logs and artifacts to Storage if available
    let persistedArtifacts: unknown[] = result.artifacts;
    try {
      const bucket = supabase.storage.from('job-artifacts');
      const logsPath = `${job.id}/logs.txt`;
      await bucket.upload(logsPath, result.logs.join('\n'), { upsert: true, contentType: 'text/plain' });
      const { data: logsPublic } = bucket.getPublicUrl(logsPath);

      const artifactsPath = `${job.id}/artifacts.json`;
      await bucket.upload(artifactsPath, new Blob([JSON.stringify(result.artifacts, null, 2)], { type: 'application/json' }), { upsert: true, contentType: 'application/json' });
      const { data: artifactsPublic } = bucket.getPublicUrl(artifactsPath);

      persistedArtifacts = [
        ...result.artifacts,
        { name: 'logs.txt', type: 'text/plain', url: logsPublic.publicUrl },
        { name: 'artifacts.json', type: 'application/json', url: artifactsPublic.publicUrl }
      ];
    } catch (e) {
      // Fallback: keep inline logs/artifacts only
    }
    
    // Update job with results
    await supabase
      .from('jobs')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString(),
        progress: 100,
        logs: result.logs.join('\n'),
        artifacts: persistedArtifacts
      })
      .eq('id', job.id);

    // Create findings if any
    if (result.findings.length > 0) {
      for (const finding of result.findings) {
        await supabase
          .from('findings')
          .insert({
            job_id: job.id,
            title: finding.title,
            description: finding.description,
            severity: finding.severity,
            category: job.category,
            evidence: { source: job.tool }
          });
      }
    }
  } catch (error) {
    console.error('Job execution failed:', error);
    // Update job status to failed
    await supabase
      .from('jobs')
      .update({
        status: 'failed',
        completed_at: new Date().toISOString(),
        logs: `Job execution failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      })
      .eq('id', job.id);
  }
};