import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

export interface Project {
  id: string;
  name: string;
  description: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface Engagement {
  id: string;
  project_id: string;
  name: string;
  description: string | null;
  scope_yaml: string;
  lab_mode: boolean;
  authorization_required: boolean;
  status: 'draft' | 'active' | 'completed' | 'archived';
  created_by: string;
  created_at: string;
  updated_at: string;
}

export const useProjects = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['projects'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as Project[];
    },
    enabled: !!user,
  });
};

export const useEngagements = (projectId?: string) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['engagements', projectId],
    queryFn: async () => {
      let query = supabase
        .from('engagements')
        .select('*')
        .order('created_at', { ascending: false });

      if (projectId) {
        query = query.eq('project_id', projectId);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data as Engagement[];
    },
    enabled: !!user,
  });
};

export const useCreateProject = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (projectData: Omit<Project, 'id' | 'created_by' | 'created_at' | 'updated_at'>) => {
      if (!user?.id) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('projects')
        .insert({
          ...projectData,
          created_by: user.id,
        })
        .select()
        .single();

      if (error) {
        // Provide more helpful error messages for common issues
        if (error.code === 'PGRST116' || error.message.includes('schema cache') || error.message.includes('could not find table')) {
          throw new Error(
            'Database schema cache is out of sync. Please:\n' +
            '1. Verify the "projects" table exists in Supabase Table Editor\n' +
            '2. Wait 2-3 minutes for cache to refresh\n' +
            '3. Clear browser cache and refresh the page\n' +
            '4. If still failing, check FIX_SCHEMA_CACHE.md for detailed steps'
          );
        } else if (error.code === '23505' || error.message.includes('unique')) {
          throw new Error('A project with this name already exists. Please use a different name.');
        } else if (error.code === '42501' || error.message.includes('permission') || error.message.includes('policy')) {
          throw new Error('You do not have permission to create projects. Please contact your administrator.');
        } else if (error.code === '23503' || error.message.includes('foreign key')) {
          throw new Error('Invalid user reference. Please log out and log back in.');
        } else if (error.message) {
          throw new Error(error.message);
        }
        throw error;
      }
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
};

export const useCreateEngagement = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (engagementData: Omit<Engagement, 'id' | 'created_by' | 'created_at' | 'updated_at'>) => {
      if (!user?.id) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('engagements')
        .insert({
          ...engagementData,
          created_by: user.id,
        })
        .select()
        .single();

      if (error) {
        if (error.code === '23503' || error.message.includes('foreign key')) {
          throw new Error('The selected project is invalid. Please select a valid project.');
        } else if (error.code === '42501' || error.message.includes('permission') || error.message.includes('policy')) {
          throw new Error('You do not have permission to create engagements. Please contact your administrator.');
        } else if (error.message) {
          throw new Error(error.message);
        }
        throw error;
      }
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['engagements'] });
    },
  });
};