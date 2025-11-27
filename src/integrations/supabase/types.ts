export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.4"
  }
  public: {
    Tables: {
      audit_logs: {
        Row: {
          action: string
          action_hash: string | null
          created_at: string
          details: Json | null
          id: string
          ip_address: unknown | null
          resource_id: string | null
          resource_type: string
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          action_hash?: string | null
          created_at?: string
          details?: Json | null
          id?: string
          ip_address?: unknown | null
          resource_id?: string | null
          resource_type: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          action_hash?: string | null
          created_at?: string
          details?: Json | null
          id?: string
          ip_address?: unknown | null
          resource_id?: string | null
          resource_type?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      engagements: {
        Row: {
          authorization_required: boolean
          created_at: string
          created_by: string
          description: string | null
          id: string
          lab_mode: boolean
          name: string
          project_id: string
          scope_yaml: string
          status: string
          updated_at: string
        }
        Insert: {
          authorization_required?: boolean
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          lab_mode?: boolean
          name: string
          project_id: string
          scope_yaml: string
          status?: string
          updated_at?: string
        }
        Update: {
          authorization_required?: boolean
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          lab_mode?: boolean
          name?: string
          project_id?: string
          scope_yaml?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "engagements_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      findings: {
        Row: {
          category: string
          created_at: string
          cwe: string | null
          description: string | null
          evidence: Json | null
          id: string
          job_id: string
          mitre_attack: string | null
          nist_csf: string | null
          owasp: string | null
          recommended_fix: string | null
          severity: string
          title: string
        }
        Insert: {
          category: string
          created_at?: string
          cwe?: string | null
          description?: string | null
          evidence?: Json | null
          id?: string
          job_id: string
          mitre_attack?: string | null
          nist_csf?: string | null
          owasp?: string | null
          recommended_fix?: string | null
          severity: string
          title: string
        }
        Update: {
          category?: string
          created_at?: string
          cwe?: string | null
          description?: string | null
          evidence?: Json | null
          id?: string
          job_id?: string
          mitre_attack?: string | null
          nist_csf?: string | null
          owasp?: string | null
          recommended_fix?: string | null
          severity?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "findings_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      jobs: {
        Row: {
          category: string
          completed_at: string | null
          created_at: string
          created_by: string
          engagement_id: string
          id: string
          logs: string[] | null
          name: string
          parameters: Json
          progress: number
          started_at: string | null
          status: string
          target: string
          tool_id: string | null
          tool_name: string
          updated_at: string
        }
        Insert: {
          category: string
          completed_at?: string | null
          created_at?: string
          created_by: string
          engagement_id: string
          id?: string
          logs?: string[] | null
          name: string
          parameters?: Json
          progress?: number
          started_at?: string | null
          status?: string
          target: string
          tool_id?: string | null
          tool_name: string
          updated_at?: string
        }
        Update: {
          category?: string
          completed_at?: string | null
          created_at?: string
          created_by?: string
          engagement_id?: string
          id?: string
          logs?: string[] | null
          name?: string
          parameters?: Json
          progress?: number
          started_at?: string | null
          status?: string
          target?: string
          tool_id?: string | null
          tool_name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "jobs_engagement_id_fkey"
            columns: ["engagement_id"]
            isOneToOne: false
            referencedRelation: "engagements"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          id: string
          role: string
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          role?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          role?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      projects: {
        Row: {
          created_at: string
          created_by: string
          description: string | null
          id: string
          name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      artifacts: {
        Row: {
          created_at: string
          hash_sha256: string | null
          id: string
          job_id: string
          mime_type: string | null
          name: string
          size_bytes: number
          storage_path: string
        }
        Insert: {
          created_at?: string
          hash_sha256?: string | null
          id?: string
          job_id: string
          mime_type?: string | null
          name: string
          size_bytes: number
          storage_path: string
        }
        Update: {
          created_at?: string
          hash_sha256?: string | null
          id?: string
          job_id?: string
          mime_type?: string | null
          name?: string
          size_bytes?: number
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "artifacts_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      tools: {
        Row: {
          created_at: string
          id: string
          manifest_yaml: string
          name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          manifest_yaml: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          manifest_yaml?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      authorization_artifacts: {
        Row: {
          allowed_targets: Json
          allowed_time_window_end: string
          allowed_time_window_start: string
          allowed_tools: Json | null
          approver_signature: string
          approver_user_id: string
          consent_file_hash: string | null
          consent_file_path: string | null
          created_at: string
          engagement_id: string
          id: string
          metadata: Json | null
          signature_algorithm: string
        }
        Insert: {
          allowed_targets: Json
          allowed_time_window_end: string
          allowed_time_window_start: string
          allowed_tools?: Json | null
          approver_signature: string
          approver_user_id: string
          consent_file_hash?: string | null
          consent_file_path?: string | null
          created_at?: string
          engagement_id: string
          id?: string
          metadata?: Json | null
          signature_algorithm?: string
        }
        Update: {
          allowed_targets?: Json
          allowed_time_window_end?: string
          allowed_time_window_start?: string
          allowed_tools?: Json | null
          approver_signature?: string
          approver_user_id?: string
          consent_file_hash?: string | null
          consent_file_path?: string | null
          created_at?: string
          engagement_id?: string
          id?: string
          metadata?: Json | null
          signature_algorithm?: string
        }
        Relationships: [
          {
            foreignKeyName: "authorization_artifacts_engagement_id_fkey"
            columns: ["engagement_id"]
            isOneToOne: false
            referencedRelation: "engagements"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
