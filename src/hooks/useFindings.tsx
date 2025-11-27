import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface Finding {
  id: string;
  job_id: string;
  title: string;
  description: string | null;
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: string;
  cwe: string | null;
  mitre_attack: string | null;
  owasp: string | null;
  nist_csf: string | null;
  recommended_fix: string | null;
  evidence: Record<string, unknown> | null;
  created_at: string;
}

export const useFindings = (jobId: string | null | undefined) => {
  return useQuery({
    queryKey: ['findings', jobId],
    queryFn: async () => {
      if (!jobId) return [];
      
      const { data, error } = await supabase
        .from('findings')
        .select('*')
        .eq('job_id', jobId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data || []) as Finding[];
    },
    enabled: !!jobId,
    refetchInterval: (query) => {
      // Poll more frequently for active jobs
      const findings = query.state.data as Finding[] | undefined;
      return findings && findings.length === 0 ? 2000 : 5000; // Poll every 2s if no findings yet, 5s otherwise
    },
  });
};
