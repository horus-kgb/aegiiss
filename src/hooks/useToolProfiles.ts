import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface ToolProfileRecord {
  id: string;
  tool_name: string;
  profile_name: string;
  description?: string | null;
  parameters: Record<string, unknown> | null;
  created_at?: string;
  updated_at?: string;
}

interface SaveToolProfileInput {
  tool_name: string;
  profile_name: string;
  description?: string;
  parameters: Record<string, unknown>;
}

interface DeleteToolProfileInput {
  id: string;
  tool_name: string;
}

export const useToolProfiles = (toolName?: string) => {
  return useQuery<ToolProfileRecord[]>({
    queryKey: ['tool-profiles', toolName],
    queryFn: async () => {
      if (!toolName) return [];

      const { data, error } = await supabase
        .from('tool_profiles')
        .select('*')
        .eq('tool_name', toolName)
        .order('profile_name', { ascending: true });

      if (error) throw error;
      return data || [];
    },
    enabled: Boolean(toolName),
    staleTime: 60 * 1000,
  });
};

export const useSaveToolProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: SaveToolProfileInput) => {
      const { data, error } = await supabase
        .from('tool_profiles')
        .insert({
          tool_name: payload.tool_name,
          profile_name: payload.profile_name,
          description: payload.description || null,
          parameters: payload.parameters,
        })
        .select()
        .single();

      if (error) throw error;
      return data as ToolProfileRecord;
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['tool-profiles', variables.tool_name] });
    },
  });
};

export const useDeleteToolProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, tool_name }: DeleteToolProfileInput) => {
      const { error } = await supabase
        .from('tool_profiles')
        .delete()
        .eq('id', id);

      if (error) throw error;
      return { id, tool_name };
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['tool-profiles', variables.tool_name] });
    },
  });
};
