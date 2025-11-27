import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { JobExecutor } from '@/lib/jobExecutor';

export interface Job {
  id: string;
  engagement_id: string;
  name: string;
  tool: string;
  category: string;
  target: string;
  parameters: Record<string, unknown>;
  status: 'queued' | 'running' | 'paused' | 'completed' | 'failed' | 'cancelled';
  progress: number;
  started_at: string | null;
  completed_at: string | null;
  logs: string | null;
  artifacts: unknown[];
  created_by: string;
  created_at: string;
  updated_at: string;
}

export const useJobs = (options?: { refetchInterval?: number }) => {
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
      // Map database response to Job interface
      // Database has tool_name, but interface expects tool
      // Database has logs as string[], but interface expects string | null
      return (data || []).map((row: any) => ({
        ...row,
        tool: row.tool_name || row.tool || '', // Map tool_name to tool
        logs: Array.isArray(row.logs) ? row.logs.join('\n') : (row.logs || null), // Convert array to string
        artifacts: [] // Artifacts are in separate table, so always empty array here
      })) as Job[];
    },
    enabled: !!user,
    refetchInterval: options?.refetchInterval !== undefined 
      ? options.refetchInterval 
      : (query) => {
          // Only poll if there are active jobs (running/queued)
          const jobs = query.state.data as Job[] | undefined;
          const hasActiveJobs = jobs?.some(job => job.status === 'running' || job.status === 'queued');
          return hasActiveJobs ? 200 : 5000; // Poll every 200ms if active, 5s otherwise
        },
    staleTime: 0, // Always consider data stale to ensure fresh updates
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

      // Map 'tool' to 'tool_name' for database schema
      const dbJobData = {
        ...jobData,
        tool_name: jobData.tool, // Database expects tool_name
        tool_id: null, // Can be set later if tool is registered
        logs: jobData.logs ? (Array.isArray(jobData.logs) ? jobData.logs : [jobData.logs]) : [],
        created_by: user.id,
      };
      // Remove fields that don't exist in database schema
      delete (dbJobData as any).tool;
      delete (dbJobData as any).artifacts; // Artifacts are stored in separate artifacts table, not in jobs table

      const { data, error } = await supabase
        .from('jobs')
        .insert(dbJobData)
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
      
      // Map database response to Job interface for return value
      const mappedData = data ? {
        ...data,
        tool: (data as any).tool_name || (data as any).tool || '',
        logs: Array.isArray((data as any).logs) ? (data as any).logs.join('\n') : ((data as any).logs || null),
        artifacts: []
      } : null;
      
      // Start job execution via External Runner (optional). Do not auto background unless explicitly requested.
      if (mappedData) {
        if (notifyRunner) {
          try {
            const runnerUrl = import.meta.env.VITE_RUNNER_URL as string | undefined;
            if (runnerUrl) {
              const toolName = String(mappedData.tool || '').toLowerCase();
              await fetch(`${runnerUrl.replace(/\/$/, '')}/api/tools/${toolName}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  jobId: mappedData.id, // Pass the jobId so runner queues existing job
                  engagementId: mappedData.engagement_id,
                  target: mappedData.target,
                  parameters: mappedData.parameters,
                }),
              });
            }
          } catch (e) {
            if (runInBackground) {
              executeJobInBackground(mappedData as Job);
            }
          }
        } else if (runInBackground) {
          // Explicit background without notifying runner
          executeJobInBackground(mappedData as Job);
        }
      }
      
      // Return mapped data matching Job interface
      return mappedData;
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
      // Map Job interface fields to database schema
      const dbUpdates: any = { ...updates };
      
      // Map 'tool' to 'tool_name' if present
      if ('tool' in dbUpdates) {
        dbUpdates.tool_name = dbUpdates.tool;
        delete dbUpdates.tool;
      }
      
      // Map 'logs' from string to array if present
      if ('logs' in dbUpdates && typeof dbUpdates.logs === 'string') {
        dbUpdates.logs = dbUpdates.logs ? [dbUpdates.logs] : [];
      }
      
      // Remove 'artifacts' as it's not in jobs table
      delete dbUpdates.artifacts;
      
      const { data, error } = await supabase
        .from('jobs')
        .update(dbUpdates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      // Map database response to Job interface
      return data ? {
        ...data,
        tool: (data as any).tool_name || (data as any).tool || '',
        logs: Array.isArray((data as any).logs) ? (data as any).logs.join('\n') : ((data as any).logs || null),
        artifacts: []
      } : data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
    },
  });
};

// Hook for job control operations (pause, resume, kill)
export const useJobControl = () => {
  const queryClient = useQueryClient();
  const runnerUrl = import.meta.env.VITE_RUNNER_URL as string | undefined;

  const pauseJob = useMutation({
    mutationFn: async (jobId: string) => {
      // Try runner API first if available
      if (runnerUrl) {
        try {
          const response = await fetch(`${runnerUrl.replace(/\/$/, '')}/api/jobs/${jobId}/pause`, { 
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
          });
          if (response.ok) {
            return await response.json();
          }
        } catch (error) {
          // Fall through to database update if runner fails
          console.warn('Runner API failed, falling back to database update:', error);
        }
      }
      
      // Fallback: Update status directly in database
      const { error } = await supabase
        .from('jobs')
        .update({ status: 'paused' })
        .eq('id', jobId);
      
      if (error) {
        throw new Error(error.message || 'Failed to pause job');
      }
      
      return { success: true, message: 'Job paused (database update)' };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
    },
  });

  const resumeJob = useMutation({
    mutationFn: async (jobId: string) => {
      // Try runner API first if available
      if (runnerUrl) {
        try {
          const response = await fetch(`${runnerUrl.replace(/\/$/, '')}/api/jobs/${jobId}/resume`, { 
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
          });
          if (response.ok) {
            return await response.json();
          }
        } catch (error) {
          // Fall through to database update if runner fails
          console.warn('Runner API failed, falling back to database update:', error);
        }
      }
      
      // Fallback: Update status directly in database
      const { error } = await supabase
        .from('jobs')
        .update({ status: 'running' })
        .eq('id', jobId);
      
      if (error) {
        throw new Error(error.message || 'Failed to resume job');
      }
      
      return { success: true, message: 'Job resumed (database update)' };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
    },
  });

  const killJob = useMutation({
    mutationFn: async (jobId: string) => {
      // Try runner API first if available
      if (runnerUrl) {
        try {
          const response = await fetch(`${runnerUrl.replace(/\/$/, '')}/api/jobs/${jobId}/kill`, { 
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
          });
          if (response.ok) {
            return await response.json();
          }
        } catch (error) {
          // Fall through to database update if runner fails
          console.warn('Runner API failed, falling back to database update:', error);
        }
      }
      
      // Fallback: Update status directly in database to cancelled
      const { error } = await supabase
        .from('jobs')
        .update({ 
          status: 'cancelled',
          completed_at: new Date().toISOString()
        })
        .eq('id', jobId);
      
      if (error) {
        throw new Error(error.message || 'Failed to stop job');
      }
      
      return { success: true, message: 'Job stopped (database update)' };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
    },
  });

  return {
    pauseJob: pauseJob.mutate,
    resumeJob: resumeJob.mutate,
    killJob: killJob.mutate,
    isPausing: pauseJob.isPending,
    isResuming: resumeJob.isPending,
    isKilling: killJob.isPending,
    pauseError: pauseJob.error,
    resumeError: resumeJob.error,
    killError: killJob.error,
  };
};

// Hook for real-time job logs via SSE (Server-Sent Events)
export const useJobLogsSSE = (jobId: string | null, enabled: boolean = true) => {
  const [logs, setLogs] = useState<string[]>([]);
  const [status, setStatus] = useState<string | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!jobId || !enabled) {
      setLogs([]);
      setStatus(null);
      setProgress(0);
      setIsConnected(false);
      return;
    }

    const runnerUrl = import.meta.env.VITE_RUNNER_URL as string | undefined;
    if (!runnerUrl) {
      // Fallback to polling if runner URL not configured
      return;
    }

    const eventSource = new EventSource(`${runnerUrl.replace(/\/$/, '')}/api/jobs/${jobId}/stream`);
    setIsConnected(true);

    // Handle generic messages
    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        
        if (data.status) {
          setStatus(data.status);
        }
        if (data.progress !== undefined) {
          setProgress(data.progress);
        }
        if (data.logs) {
          const logLines = typeof data.logs === 'string' 
            ? data.logs.split('\n').filter((line: string) => line.trim())
            : Array.isArray(data.logs) 
              ? data.logs.filter((line: string) => line.trim())
              : [];
          setLogs(logLines);
        }
      } catch (error) {
        console.error('Error parsing SSE event:', error);
      }
    };

    // Handle status updates (full job state)
    eventSource.addEventListener('status', (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.status) setStatus(data.status);
        if (data.progress !== undefined) setProgress(data.progress);
        if (data.logs) {
          const logLines = typeof data.logs === 'string' 
            ? data.logs.split('\n').filter((line: string) => line.trim())
            : Array.isArray(data.logs) 
              ? data.logs.filter((line: string) => line.trim())
              : [];
          setLogs(logLines);
        }
      } catch (error) {
        console.error('Error parsing status event:', error);
      }
    });

    // Handle real-time log updates (new log line)
    eventSource.addEventListener('log', (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.log) {
          setLogs(prev => [...prev, data.log]);
        }
        if (data.logs && Array.isArray(data.logs)) {
          setLogs(data.logs);
        }
      } catch (error) {
        console.error('Error parsing log event:', error);
      }
    });

    // Handle real-time progress updates
    eventSource.addEventListener('progress', (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.progress !== undefined) {
          setProgress(data.progress);
        }
      } catch (error) {
        console.error('Error parsing progress event:', error);
      }
    });

    eventSource.onerror = (error) => {
      console.error('SSE connection error:', error);
      setIsConnected(false);
      eventSource.close();
    };

    return () => {
      eventSource.close();
      setIsConnected(false);
    };
  }, [jobId, enabled]);

  return { logs, status, progress, isConnected };
};

// Background job execution
const executeJobInBackground = async (job: Job) => {
  const jobExecutor = JobExecutor.getInstance();
  
  try {
    // Try to use external runner first if available
    const runnerUrl = import.meta.env.VITE_RUNNER_URL as string | undefined;
    if (runnerUrl) {
      try {
        const toolName = String(job.tool || '').toLowerCase();
        const res = await fetch(`${runnerUrl.replace(/\/$/, '')}/api/tools/${toolName}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            jobId: job.id,
            engagementId: job.engagement_id,
            target: job.target,
            name: job.name,
            parameters: job.parameters,
            createdBy: job.created_by,
          }),
        });
        
        if (!res.ok) {
          throw new Error(`Runner API error: ${res.statusText}`);
        }
      } catch (runnerError) {
        console.warn('External runner not available, using local executor:', runnerError);
      }
    }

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
    // Note: artifacts are stored in separate artifacts table, not in jobs table
    // Database expects logs as array, not string
    await supabase
      .from('jobs')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString(),
        progress: 100,
        logs: Array.isArray(result.logs) ? result.logs : [result.logs], // Database expects array
      })
      .eq('id', job.id);
    
    // Store artifacts in separate artifacts table
    if (persistedArtifacts && persistedArtifacts.length > 0) {
      for (const artifact of persistedArtifacts) {
        if (typeof artifact === 'object' && artifact !== null && 'name' in artifact) {
          await supabase
            .from('artifacts')
            .insert({
              job_id: job.id,
              name: (artifact as any).name || 'artifact',
              storage_path: (artifact as any).url || (artifact as any).path || '',
              size_bytes: (artifact as any).size || 0,
              mime_type: (artifact as any).type || null,
              hash_sha256: null
            });
        }
      }
    }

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
    // Database expects logs as array
    await supabase
      .from('jobs')
      .update({
        status: 'failed',
        completed_at: new Date().toISOString(),
        logs: [`Job execution failed: ${error instanceof Error ? error.message : 'Unknown error'}`] // Database expects array
      })
      .eq('id', job.id);
  }
};
