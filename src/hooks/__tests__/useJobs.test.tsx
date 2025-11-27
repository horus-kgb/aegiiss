import { describe, it, expect, beforeEach, vi, beforeAll, afterAll } from 'vitest';
import { act, waitFor } from '@testing-library/react';
import {
  createQueryBuilder,
  resetSupabaseClientMock,
  type SupabaseClientMock,
} from '@/test/mocks/supabaseClient';
import { renderHookWithClient } from '@/test/utils';
import {
  useCreateJob,
  useJobControl,
  useJobLogsSSE,
  useJobs,
} from '@/hooks/useJobs';

const supabaseMockRef = vi.hoisted(() => ({
  current: null as SupabaseClientMock | null,
}));
const authState = {
  user: { id: 'user-1' },
};
const jobExecutor = {
  executeJob: vi.fn().mockResolvedValue({
    logs: [],
    artifacts: [],
    findings: [],
  }),
};

vi.mock('@/integrations/supabase/client', async () => {
  const { createSupabaseClientMock } = await import('@/test/mocks/supabaseClient');
  supabaseMockRef.current = createSupabaseClientMock();
  return { supabase: supabaseMockRef.current };
});

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => authState,
}));

vi.mock('@/lib/jobExecutor', () => ({
  JobExecutor: {
    getInstance: () => jobExecutor,
  },
}));

class MockEventSource {
  static instances: MockEventSource[] = [];
  url: string;
  closed = false;
  onmessage: ((event: MessageEvent) => void) | null = null;
  onerror: ((event: Event) => void) | null = null;
  private listeners = new Map<string, Array<(event: MessageEvent) => void>>();

  constructor(url: string) {
    this.url = url;
    MockEventSource.instances.push(this);
  }

  addEventListener(type: string, listener: (event: MessageEvent) => void) {
    const existing = this.listeners.get(type) || [];
    existing.push(listener);
    this.listeners.set(type, existing);
  }

  emit(type: string, payload: unknown) {
    const event = { data: JSON.stringify(payload) } as MessageEvent;
    if (type === 'message' && this.onmessage) {
      this.onmessage(event);
    }
    const handlers = this.listeners.get(type) || [];
    handlers.forEach((handler) => handler(event));
  }

  close() {
    this.closed = true;
  }
}

globalThis.EventSource = MockEventSource as unknown as typeof EventSource;

const getSupabaseMock = () => {
  if (!supabaseMockRef.current) {
    throw new Error('Supabase mock not initialized');
  }
  return supabaseMockRef.current;
};

const getChannelInstance = () => getSupabaseMock().channel.mock.results[0]?.value;

const mockTable = (builder: ReturnType<typeof createQueryBuilder>) => {
  getSupabaseMock().from.mockImplementation(() => builder as any);
};

describe('useJobs hooks', () => {
  beforeAll(() => {
    vi.stubEnv('VITE_RUNNER_URL', 'http://runner.test');
  });

  afterAll(() => {
    vi.unstubAllEnvs();
  });

  beforeEach(() => {
    resetSupabaseClientMock(getSupabaseMock());
    jobExecutor.executeJob.mockClear();
    authState.user = { id: 'user-1' };
    MockEventSource.instances = [];
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true }),
    }) as unknown as typeof fetch;
  });

  it('maps database rows into Job models with derived fields', async () => {
    const builder = createQueryBuilder();
    builder.order.mockResolvedValue({
      data: [
        {
          id: 'job-1',
          tool_name: 'Nmap',
          logs: ['line-1', 'line-2'],
          status: 'running',
        },
      ],
      error: null,
    });
    mockTable(builder);

    const { result, unmount } = renderHookWithClient(() => useJobs());

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data?.[0].tool).toBe('Nmap');
    expect(result.current.data?.[0].logs).toBe('line-1\nline-2');

    const channelInstance = getChannelInstance();
    unmount();
    const supabaseMock = getSupabaseMock();
    expect(supabaseMock.removeChannel).toHaveBeenCalledWith(channelInstance);
  });

  it('creates jobs and forwards runner notifications', async () => {
    const builder = createQueryBuilder();
    builder.insert.mockReturnThis();
    builder.select.mockReturnThis();
    builder.single.mockResolvedValue({
      data: {
        id: 'job-123',
        engagement_id: 'eng-1',
        target: 'example.com',
        tool_name: 'Nmap',
        parameters: {},
        logs: [],
      },
      error: null,
    });
    mockTable(builder);

    const { result } = renderHookWithClient(() => useCreateJob());

    const jobInput = {
      id: '',
      engagement_id: 'eng-1',
      name: 'Test Scan',
      tool: 'Nmap',
      category: 'offensive',
      target: 'example.com',
      parameters: {},
      status: 'queued',
      progress: 0,
      started_at: null,
      completed_at: null,
      logs: null,
      artifacts: [],
      created_by: 'user-1',
      created_at: '',
      updated_at: '',
    } as const;

    let response: Awaited<ReturnType<typeof result.current.mutateAsync>>;
    await act(async () => {
      response = await result.current.mutateAsync(jobInput);
    });

    expect(response?.tool).toBe('Nmap');
    expect(globalThis.fetch).toHaveBeenCalledWith(
      'http://runner.test/api/tools/nmap',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('surfaces duplicate job errors with friendly messaging', async () => {
    const builder = createQueryBuilder();
    builder.insert.mockReturnThis();
    builder.select.mockReturnThis();
    builder.single.mockResolvedValue({
      data: null,
      error: { code: '23505', message: 'duplicate key value violates unique constraint' },
    });
    mockTable(builder);

    const { result } = renderHookWithClient(() => useCreateJob());

    await expect(
      result.current.mutateAsync({
        id: '',
        engagement_id: 'eng-1',
        name: 'Dup',
        tool: 'Nmap',
        category: 'offensive',
        target: 'example.com',
        parameters: {},
        status: 'queued',
        progress: 0,
        started_at: null,
        completed_at: null,
        logs: null,
        artifacts: [],
        created_by: 'user-1',
        created_at: '',
        updated_at: '',
      })
    ).rejects.toThrow(/already exists/i);
  });

  it('prefers runner API for job control and falls back to Supabase updates', async () => {
    const builder = createQueryBuilder();
    builder.update.mockResolvedValue({
      data: null,
      error: null,
    });
    mockTable(builder);

    const { result } = renderHookWithClient(() => useJobControl());

    // Runner success path
    act(() => {
      result.current.pauseJob('job-1');
    });

    await waitFor(() => {
      expect(globalThis.fetch).toHaveBeenCalledWith(
        'http://runner.test/api/jobs/job-1/pause',
        expect.objectContaining({ method: 'POST' })
      );
    });

    // Runner failure -> fallback to Supabase update
    (globalThis.fetch as vi.Mock).mockRejectedValueOnce(new Error('runner down'));

    act(() => {
      result.current.resumeJob('job-1');
    });

    await waitFor(() => {
      expect(builder.update).toHaveBeenCalledWith({ status: 'running' });
    });
  });

  it('streams job logs over SSE and cleans up on unmount', async () => {
    const { result, unmount } = renderHookWithClient(() => useJobLogsSSE('job-42'));

    const eventSource = MockEventSource.instances[0];
    expect(eventSource.url).toBe('http://runner.test/api/jobs/job-42/stream');

    act(() => {
      eventSource.emit('message', { status: 'running', progress: 40, logs: ['line'] });
      eventSource.emit('status', { status: 'completed', progress: 100, logs: ['line', 'done'] });
    });

    await waitFor(() => {
      expect(result.current.status).toBe('completed');
      expect(result.current.progress).toBe(100);
      expect(result.current.logs).toEqual(['line', 'done']);
    });

    unmount();
    expect(eventSource.closed).toBe(true);
  });
});

