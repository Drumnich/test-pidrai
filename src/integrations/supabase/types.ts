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
    PostgrestVersion: "12.2.3 (519615d)"
  }
  public: {
    Tables: {
      chat_sessions: {
        Row: {
          created_at: string | null
          id: string
          model: string | null
          persona: string | null
          project: Json | null
          project_id: string | null
          starred: boolean | null
          title: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          model?: string | null
          persona?: string | null
          project?: Json | null
          project_id?: string | null
          starred?: boolean | null
          title?: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          model?: string | null
          persona?: string | null
          project?: Json | null
          project_id?: string | null
          starred?: boolean | null
          title?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_sessions_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      code_messages: {
        Row: {
          content: Json
          created_at: string
          id: string
          project_id: string | null
          request_id: string | null
          role: string
        }
        Insert: {
          content: Json
          created_at?: string
          id?: string
          project_id?: string | null
          request_id?: string | null
          role: string
        }
        Update: {
          content?: Json
          created_at?: string
          id?: string
          project_id?: string | null
          request_id?: string | null
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "code_messages_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      drafts: {
        Row: {
          content: Json
          context_id: string
          id: string
          kind: string
          updated_at: string
          user_id: string
        }
        Insert: {
          content: Json
          context_id: string
          id?: string
          kind: string
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: Json
          context_id?: string
          id?: string
          kind?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      messages: {
        Row: {
          content: string
          created_at: string | null
          error_details: Json | null
          file_id: string | null
          file_metadata: Json | null
          id: string
          message_hash: string | null
          metadata: Json | null
          parent_message_id: string | null
          provider: string | null
          request_id: string | null
          retry_count: number | null
          session_id: string
          status: string | null
          type: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string | null
          error_details?: Json | null
          file_id?: string | null
          file_metadata?: Json | null
          id?: string
          message_hash?: string | null
          metadata?: Json | null
          parent_message_id?: string | null
          provider?: string | null
          request_id?: string | null
          retry_count?: number | null
          session_id: string
          status?: string | null
          type: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string | null
          error_details?: Json | null
          file_id?: string | null
          file_metadata?: Json | null
          id?: string
          message_hash?: string | null
          metadata?: Json | null
          parent_message_id?: string | null
          provider?: string | null
          request_id?: string | null
          retry_count?: number | null
          session_id?: string
          status?: string | null
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_messages_session_id"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "chat_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_file_id_fkey"
            columns: ["file_id"]
            isOneToOne: false
            referencedRelation: "user_files"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_parent_message_id_fkey"
            columns: ["parent_message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "chat_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      openai_events: {
        Row: {
          assistant_id: string | null
          batch_id: string | null
          created_at: string
          eval_id: string | null
          event_data: Json
          event_status: string
          event_type: string
          id: string
          job_id: string | null
          model_id: string | null
          response_id: string | null
          updated_at: string
        }
        Insert: {
          assistant_id?: string | null
          batch_id?: string | null
          created_at?: string
          eval_id?: string | null
          event_data: Json
          event_status: string
          event_type: string
          id?: string
          job_id?: string | null
          model_id?: string | null
          response_id?: string | null
          updated_at?: string
        }
        Update: {
          assistant_id?: string | null
          batch_id?: string | null
          created_at?: string
          eval_id?: string | null
          event_data?: Json
          event_status?: string
          event_type?: string
          id?: string
          job_id?: string | null
          model_id?: string | null
          response_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      plans: {
        Row: {
          correlation_id: string | null
          created_at: string
          created_by: string
          id: string
          project_id: string | null
          session_id: string
          steps: Json
          title: string
        }
        Insert: {
          correlation_id?: string | null
          created_at?: string
          created_by: string
          id?: string
          project_id?: string | null
          session_id: string
          steps?: Json
          title: string
        }
        Update: {
          correlation_id?: string | null
          created_at?: string
          created_by?: string
          id?: string
          project_id?: string | null
          session_id?: string
          steps?: Json
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "plans_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "plans_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "chat_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          age: string | null
          avatar_url: string | null
          bio: string | null
          company_name: string | null
          company_size: string | null
          created_at: string | null
          department: string | null
          education_level: string | null
          email: string | null
          employment_status: string | null
          first_name: string | null
          heard_about_source: string | null
          id: string
          industry: string | null
          job_title: string | null
          last_name: string | null
          linkedin_url: string | null
          marketing_consent: boolean | null
          phone: string | null
          preferred_language: string | null
          primary_ai_goal: string | null
          profile_completed: boolean | null
          referral_code: string | null
          signup_source: string | null
          terms_accepted: boolean | null
          timezone: string | null
          updated_at: string | null
          website_url: string | null
          work_location: string | null
          years_of_experience: string | null
        }
        Insert: {
          age?: string | null
          avatar_url?: string | null
          bio?: string | null
          company_name?: string | null
          company_size?: string | null
          created_at?: string | null
          department?: string | null
          education_level?: string | null
          email?: string | null
          employment_status?: string | null
          first_name?: string | null
          heard_about_source?: string | null
          id: string
          industry?: string | null
          job_title?: string | null
          last_name?: string | null
          linkedin_url?: string | null
          marketing_consent?: boolean | null
          phone?: string | null
          preferred_language?: string | null
          primary_ai_goal?: string | null
          profile_completed?: boolean | null
          referral_code?: string | null
          signup_source?: string | null
          terms_accepted?: boolean | null
          timezone?: string | null
          updated_at?: string | null
          website_url?: string | null
          work_location?: string | null
          years_of_experience?: string | null
        }
        Update: {
          age?: string | null
          avatar_url?: string | null
          bio?: string | null
          company_name?: string | null
          company_size?: string | null
          created_at?: string | null
          department?: string | null
          education_level?: string | null
          email?: string | null
          employment_status?: string | null
          first_name?: string | null
          heard_about_source?: string | null
          id?: string
          industry?: string | null
          job_title?: string | null
          last_name?: string | null
          linkedin_url?: string | null
          marketing_consent?: boolean | null
          phone?: string | null
          preferred_language?: string | null
          primary_ai_goal?: string | null
          profile_completed?: boolean | null
          referral_code?: string | null
          signup_source?: string | null
          terms_accepted?: boolean | null
          timezone?: string | null
          updated_at?: string | null
          website_url?: string | null
          work_location?: string | null
          years_of_experience?: string | null
        }
        Relationships: []
      }
      projects: {
        Row: {
          content: string | null
          created_at: string
          id: string
          language: string
          name: string
          session_id: string | null
          status: string
          thread_id: string | null
          title: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          content?: string | null
          created_at?: string
          id?: string
          language: string
          name: string
          session_id?: string | null
          status?: string
          thread_id?: string | null
          title?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          content?: string | null
          created_at?: string
          id?: string
          language?: string
          name?: string
          session_id?: string | null
          status?: string
          thread_id?: string | null
          title?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "projects_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "chat_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      provider_health: {
        Row: {
          error_rate: number
          id: string
          latency_ms: number
          model: string | null
          provider: string
          request_count: number
          status: string
          timestamp: string
        }
        Insert: {
          error_rate?: number
          id?: string
          latency_ms: number
          model?: string | null
          provider: string
          request_count?: number
          status: string
          timestamp?: string
        }
        Update: {
          error_rate?: number
          id?: string
          latency_ms?: number
          model?: string | null
          provider?: string
          request_count?: number
          status?: string
          timestamp?: string
        }
        Relationships: []
      }
      request_metrics: {
        Row: {
          content_length: number | null
          created_at: string | null
          end_time: string | null
          error_code: string | null
          error_message: string | null
          id: string
          input_tokens: number | null
          latency_ms: number | null
          model: string
          output_tokens: number | null
          provider: string
          request_id: string
          retry_count: number | null
          session_id: string | null
          start_time: string
          status: string
          user_id: string | null
        }
        Insert: {
          content_length?: number | null
          created_at?: string | null
          end_time?: string | null
          error_code?: string | null
          error_message?: string | null
          id?: string
          input_tokens?: number | null
          latency_ms?: number | null
          model: string
          output_tokens?: number | null
          provider: string
          request_id: string
          retry_count?: number | null
          session_id?: string | null
          start_time: string
          status: string
          user_id?: string | null
        }
        Update: {
          content_length?: number | null
          created_at?: string | null
          end_time?: string | null
          error_code?: string | null
          error_message?: string | null
          id?: string
          input_tokens?: number | null
          latency_ms?: number | null
          model?: string
          output_tokens?: number | null
          provider?: string
          request_id?: string
          retry_count?: number | null
          session_id?: string | null
          start_time?: string
          status?: string
          user_id?: string | null
        }
        Relationships: []
      }
      security_audit_log: {
        Row: {
          created_at: string | null
          event_details: Json | null
          event_type: string
          id: string
          ip_address: unknown | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          event_details?: Json | null
          event_type: string
          id?: string
          ip_address?: unknown | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          event_details?: Json | null
          event_type?: string
          id?: string
          ip_address?: unknown | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      session_analytics: {
        Row: {
          avg_latency_ms: number | null
          created_at: string | null
          error_count: number | null
          first_message_at: string | null
          id: string
          last_message_at: string | null
          message_count: number | null
          models_used: string[] | null
          providers_used: string[] | null
          session_duration_ms: number | null
          session_id: string
          total_input_tokens: number | null
          total_output_tokens: number | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          avg_latency_ms?: number | null
          created_at?: string | null
          error_count?: number | null
          first_message_at?: string | null
          id?: string
          last_message_at?: string | null
          message_count?: number | null
          models_used?: string[] | null
          providers_used?: string[] | null
          session_duration_ms?: number | null
          session_id: string
          total_input_tokens?: number | null
          total_output_tokens?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          avg_latency_ms?: number | null
          created_at?: string | null
          error_count?: number | null
          first_message_at?: string | null
          id?: string
          last_message_at?: string | null
          message_count?: number | null
          models_used?: string[] | null
          providers_used?: string[] | null
          session_duration_ms?: number | null
          session_id?: string
          total_input_tokens?: number | null
          total_output_tokens?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      songs: {
        Row: {
          audio_path: string | null
          audio_url: string | null
          cover_url: string | null
          created_at: string | null
          duration_seconds: number | null
          generation_params: Json | null
          id: string
          prompt: Json | null
          status: string | null
          suno_audio_id: string | null
          suno_task_id: string | null
          title: string | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          audio_path?: string | null
          audio_url?: string | null
          cover_url?: string | null
          created_at?: string | null
          duration_seconds?: number | null
          generation_params?: Json | null
          id?: string
          prompt?: Json | null
          status?: string | null
          suno_audio_id?: string | null
          suno_task_id?: string | null
          title?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          audio_path?: string | null
          audio_url?: string | null
          cover_url?: string | null
          created_at?: string | null
          duration_seconds?: number | null
          generation_params?: Json | null
          id?: string
          prompt?: Json | null
          status?: string | null
          suno_audio_id?: string | null
          suno_task_id?: string | null
          title?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      subscribers: {
        Row: {
          blocked: boolean
          chat_usage_count: number
          chat_usage_limit: number
          chat_usage_reset_date: string | null
          created_at: string
          email: string
          id: string
          manual_override: boolean
          stripe_customer_id: string | null
          subscribed: boolean
          subscription_end: string | null
          subscription_tier: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          blocked?: boolean
          chat_usage_count?: number
          chat_usage_limit?: number
          chat_usage_reset_date?: string | null
          created_at?: string
          email: string
          id?: string
          manual_override?: boolean
          stripe_customer_id?: string | null
          subscribed?: boolean
          subscription_end?: string | null
          subscription_tier?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          blocked?: boolean
          chat_usage_count?: number
          chat_usage_limit?: number
          chat_usage_reset_date?: string | null
          created_at?: string
          email?: string
          id?: string
          manual_override?: boolean
          stripe_customer_id?: string | null
          subscribed?: boolean
          subscription_end?: string | null
          subscription_tier?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      suno_tasks: {
        Row: {
          created_at: string | null
          error_code: string | null
          error_message: string | null
          id: string
          param: Json | null
          response: Json | null
          status: string
          task_id: string
          type: string
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          error_code?: string | null
          error_message?: string | null
          id?: string
          param?: Json | null
          response?: Json | null
          status?: string
          task_id: string
          type?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          error_code?: string | null
          error_message?: string | null
          id?: string
          param?: Json | null
          response?: Json | null
          status?: string
          task_id?: string
          type?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      system_alerts: {
        Row: {
          alert_type: string
          created_at: string | null
          id: string
          message: string
          metadata: Json | null
          model: string | null
          provider: string | null
          resolved: boolean | null
          resolved_at: string | null
          severity: string
        }
        Insert: {
          alert_type: string
          created_at?: string | null
          id?: string
          message: string
          metadata?: Json | null
          model?: string | null
          provider?: string | null
          resolved?: boolean | null
          resolved_at?: string | null
          severity: string
        }
        Update: {
          alert_type?: string
          created_at?: string | null
          id?: string
          message?: string
          metadata?: Json | null
          model?: string | null
          provider?: string | null
          resolved?: boolean | null
          resolved_at?: string | null
          severity?: string
        }
        Relationships: []
      }
      user_files: {
        Row: {
          content_type: string
          created_at: string
          file_size: number
          filename: string
          id: string
          preview_data: Json | null
          storage_path: string
          updated_at: string
          user_id: string
        }
        Insert: {
          content_type: string
          created_at?: string
          file_size: number
          filename: string
          id?: string
          preview_data?: Json | null
          storage_path: string
          updated_at?: string
          user_id: string
        }
        Update: {
          content_type?: string
          created_at?: string
          file_size?: number
          filename?: string
          id?: string
          preview_data?: Json | null
          storage_path?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      cleanup_expired_password_reset_tokens: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      create_or_get_session_id: {
        Args: { p_persona?: string; p_user_id: string }
        Returns: string
      }
      encrypt_sensitive_content: {
        Args: { content: string }
        Returns: string
      }
      generate_message_hash: {
        Args: {
          p_content: string
          p_request_id?: string
          p_role: string
          p_session_id: string
        }
        Returns: string
      }
      get_provider_performance: {
        Args: { p_hours?: number; p_provider: string }
        Returns: {
          avg_latency_ms: number
          error_count: number
          model: string
          p95_latency_ms: number
          provider: string
          request_count: number
          success_rate: number
          total_tokens: number
        }[]
      }
      increment_chat_usage: {
        Args: { user_email: string }
        Returns: boolean
      }
      log_security_event: {
        Args: {
          p_event_details?: Json
          p_event_type: string
          p_ip_address?: unknown
          p_user_agent?: string
          p_user_id: string
        }
        Returns: string
      }
      record_system_alert: {
        Args: {
          p_alert_type: string
          p_message?: string
          p_metadata?: Json
          p_model?: string
          p_provider?: string
          p_severity: string
        }
        Returns: string
      }
      reset_monthly_chat_usage: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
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
