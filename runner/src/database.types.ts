/**
 * Generated database types for Supabase
 * This file should be regenerated when schema changes
 * For now, we define a minimal interface matching our schema
 */

export interface Database {
  public: {
    Tables: {
      jobs: {
        Row: {
          id: string;
          engagement_id: string;
          tool_id: string | null;
          tool_name: string;
          name: string;
          category: string;
          target: string;
          parameters: Record<string, unknown>;
          status: 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';
          progress: number;
          started_at: string | null;
          completed_at: string | null;
          logs: string[] | null;
          created_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['jobs']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['jobs']['Insert']>;
      };
      tools: {
        Row: {
          id: string;
          name: string;
          manifest_yaml: string;
          created_at: string;
          updated_at: string;
        };
      };
      engagements: {
        Row: {
          id: string;
          project_id: string;
          name: string;
          description: string | null;
          scope_yaml: string;
          lab_mode: boolean;
          authorization_required: boolean;
          status: string;
          created_by: string;
          created_at: string;
          updated_at: string;
        };
      };
      projects: {
        Row: {
          id: string;
          org_id: string | null;
          name: string;
          description: string | null;
          created_by: string;
          created_at: string;
          updated_at: string;
        };
      };
      artifacts: {
        Row: {
          id: string;
          job_id: string;
          name: string;
          storage_path: string;
          size_bytes: number;
          mime_type: string | null;
          hash_sha256: string | null;
          created_at: string;
        };
      };
      findings: {
        Row: {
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
        };
      };
    };
  };
}

