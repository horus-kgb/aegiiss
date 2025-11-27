import { useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';

export type RunnerHealthStatus = 'ok' | 'degraded' | 'down';

export interface ComponentHealth {
  status: RunnerHealthStatus;
  latencyMs?: number;
  error?: string;
}

export interface RunnerHealthSnapshot {
  status: RunnerHealthStatus;
  timestamp: string;
  uptimeSeconds: number;
  redis: ComponentHealth;
  docker: ComponentHealth;
  supabase: ComponentHealth;
  queue?: Record<string, number>;
}

const runnerUrl = import.meta.env.VITE_RUNNER_URL?.replace(/\/$/, '');

const fetchRunnerHealth = async (): Promise<RunnerHealthSnapshot> => {
  if (!runnerUrl) {
    throw new Error('Runner URL is not configured');
  }

  const response = await fetch(`${runnerUrl}/health`, {
    headers: { 'Content-Type': 'application/json' },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || `Runner health request failed (${response.status})`);
  }

  return response.json() as Promise<RunnerHealthSnapshot>;
};

export const useRunnerHealth = () => {
  const query = useQuery({
    queryKey: ['runner-health'],
    queryFn: fetchRunnerHealth,
    enabled: Boolean(runnerUrl),
    refetchInterval: 30_000,
    staleTime: 15_000,
    retry: 1,
  });

  useEffect(() => {
    if (query.data && query.data.status !== 'ok') {
      console.warn('[Runner Health] status degraded', query.data);
    }
  }, [query.data?.status]);

  const snapshot = useMemo(() => query.data, [query.data]);

  return {
    ...query,
    snapshot,
    runnerConfigured: Boolean(runnerUrl),
  };
};

