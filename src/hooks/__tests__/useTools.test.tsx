import { describe, it, expect, beforeEach, vi } from 'vitest';
import { waitFor } from '@testing-library/react';
import { useTools } from '@/hooks/useTools';
import { renderHookWithClient } from '@/test/utils';
import {
  createQueryBuilder,
  resetSupabaseClientMock,
  type SupabaseClientMock,
} from '@/test/mocks/supabaseClient';

const supabaseMockRef = vi.hoisted(() => ({
  current: null as SupabaseClientMock | null,
}));

vi.mock('@/integrations/supabase/client', async () => {
  const { createSupabaseClientMock } = await import('@/test/mocks/supabaseClient');
  supabaseMockRef.current = createSupabaseClientMock();
  return { supabase: supabaseMockRef.current };
});

const getSupabaseMock = () => {
  if (!supabaseMockRef.current) {
    throw new Error('Supabase mock not initialized');
  }
  return supabaseMockRef.current;
};

describe('useTools', () => {
  beforeEach(() => {
    resetSupabaseClientMock(getSupabaseMock());
  });

  it('parses manifests and derives categories from tool names', async () => {
    const supabaseMock = getSupabaseMock();
    const toolsData = [
      {
        id: '1',
        name: 'Nmap',
        manifest_yaml: `
name: nmap
command:
  - nmap
  - {{params.flags}}
parameters:
  - name: target
    type: string
safety:
  destructive: false
  requires_lab_mode: false
        `,
      },
      {
        id: '2',
        name: 'Nuclei',
        manifest_yaml: `
name: nuclei
command: ["nuclei"]
parameters: []
safety:
  destructive: false
  requires_lab_mode: false
        `,
      },
    ];

    const builder = createQueryBuilder();
    builder.order.mockResolvedValue({ data: toolsData, error: null });
    supabaseMock.from.mockReturnValue(builder as any);

    const { result } = renderHookWithClient(() => useTools());

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(supabaseMock.from).toHaveBeenCalledWith('tools');
    expect(result.current.data).toHaveLength(2);
    expect(result.current.data?.[0].manifest?.name).toBe('nmap');
    expect(result.current.data?.[0].category).toBe('network');
    expect(result.current.data?.[1].category).toBe('vuln');
  });

  it('surfaces Supabase errors through React Query', async () => {
    const supabaseMock = getSupabaseMock();
    const builder = createQueryBuilder();
    builder.order.mockResolvedValue({
      data: null,
      error: new Error('boom'),
    });
    supabaseMock.from.mockReturnValue(builder as any);

    const { result } = renderHookWithClient(() => useTools());

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toBeInstanceOf(Error);
    expect((result.current.error as Error).message).toBe('boom');
  });
});

