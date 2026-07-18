export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      learner_preferences: {
        Row: {
          confidence_level: Database["public"]["Enums"]["confidence_level"];
          created_at: string;
          daily_goal_minutes: number;
          leaderboard_opt_in: boolean;
          learning_goal: string | null;
          motion_preference: Database["public"]["Enums"]["motion_preference"];
          onboarding_step: number;
          recommended_starting_point:
            Database["public"]["Enums"]["starting_point"] | null;
          roman_urdu_enabled: boolean;
          starting_point: Database["public"]["Enums"]["starting_point"] | null;
          updated_at: string;
          urdu_text_size: Database["public"]["Enums"]["urdu_text_size"];
          user_id: string;
        };
        Insert: {
          confidence_level?: Database["public"]["Enums"]["confidence_level"];
          created_at?: string;
          daily_goal_minutes?: number;
          leaderboard_opt_in?: boolean;
          learning_goal?: string | null;
          motion_preference?: Database["public"]["Enums"]["motion_preference"];
          onboarding_step?: number;
          recommended_starting_point?:
            Database["public"]["Enums"]["starting_point"] | null;
          roman_urdu_enabled?: boolean;
          starting_point?: Database["public"]["Enums"]["starting_point"] | null;
          updated_at?: string;
          urdu_text_size?: Database["public"]["Enums"]["urdu_text_size"];
          user_id: string;
        };
        Update: {
          confidence_level?: Database["public"]["Enums"]["confidence_level"];
          created_at?: string;
          daily_goal_minutes?: number;
          leaderboard_opt_in?: boolean;
          learning_goal?: string | null;
          motion_preference?: Database["public"]["Enums"]["motion_preference"];
          onboarding_step?: number;
          recommended_starting_point?:
            Database["public"]["Enums"]["starting_point"] | null;
          roman_urdu_enabled?: boolean;
          starting_point?: Database["public"]["Enums"]["starting_point"] | null;
          updated_at?: string;
          urdu_text_size?: Database["public"]["Enums"]["urdu_text_size"];
          user_id?: string;
        };
        Relationships: [];
      };
      learner_profiles: {
        Row: {
          age_confirmed_13_plus: boolean;
          avatar_path: string | null;
          created_at: string;
          display_name: string;
          id: string;
          onboarding_completed_at: string | null;
          updated_at: string;
        };
        Insert: {
          age_confirmed_13_plus?: boolean;
          avatar_path?: string | null;
          created_at?: string;
          display_name?: string;
          id: string;
          onboarding_completed_at?: string | null;
          updated_at?: string;
        };
        Update: {
          age_confirmed_13_plus?: boolean;
          avatar_path?: string | null;
          created_at?: string;
          display_name?: string;
          id?: string;
          onboarding_completed_at?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      lessons: {
        Row: {
          created_at: string;
          description: string | null;
          estimated_minutes: number;
          id: string;
          published_at: string | null;
          slug: string;
          sort_order: number;
          status: Database["public"]["Enums"]["content_status"];
          title: string;
          unit_id: string;
          updated_at: string;
          urdu_title: string | null;
          xp_reward: number;
        };
        Insert: {
          created_at?: string;
          description?: string | null;
          estimated_minutes?: number;
          id?: string;
          published_at?: string | null;
          slug: string;
          sort_order?: number;
          status?: Database["public"]["Enums"]["content_status"];
          title: string;
          unit_id: string;
          updated_at?: string;
          urdu_title?: string | null;
          xp_reward?: number;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          estimated_minutes?: number;
          id?: string;
          published_at?: string | null;
          slug?: string;
          sort_order?: number;
          status?: Database["public"]["Enums"]["content_status"];
          title?: string;
          unit_id?: string;
          updated_at?: string;
          urdu_title?: string | null;
          xp_reward?: number;
        };
        Relationships: [
          {
            foreignKeyName: "lessons_unit_id_fkey";
            columns: ["unit_id"];
            isOneToOne: false;
            referencedRelation: "units";
            referencedColumns: ["id"];
          },
        ];
      };
      sections: {
        Row: {
          created_at: string;
          description: string | null;
          id: string;
          published_at: string | null;
          slug: string;
          sort_order: number;
          status: Database["public"]["Enums"]["content_status"];
          title: string;
          track_id: string;
          updated_at: string;
          urdu_title: string | null;
        };
        Insert: {
          created_at?: string;
          description?: string | null;
          id?: string;
          published_at?: string | null;
          slug: string;
          sort_order?: number;
          status?: Database["public"]["Enums"]["content_status"];
          title: string;
          track_id: string;
          updated_at?: string;
          urdu_title?: string | null;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          id?: string;
          published_at?: string | null;
          slug?: string;
          sort_order?: number;
          status?: Database["public"]["Enums"]["content_status"];
          title?: string;
          track_id?: string;
          updated_at?: string;
          urdu_title?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "sections_track_id_fkey";
            columns: ["track_id"];
            isOneToOne: false;
            referencedRelation: "tracks";
            referencedColumns: ["id"];
          },
        ];
      };
      tracks: {
        Row: {
          created_at: string;
          description: string | null;
          id: string;
          published_at: string | null;
          slug: string;
          sort_order: number;
          status: Database["public"]["Enums"]["content_status"];
          title: string;
          updated_at: string;
          urdu_title: string | null;
        };
        Insert: {
          created_at?: string;
          description?: string | null;
          id?: string;
          published_at?: string | null;
          slug: string;
          sort_order?: number;
          status?: Database["public"]["Enums"]["content_status"];
          title: string;
          updated_at?: string;
          urdu_title?: string | null;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          id?: string;
          published_at?: string | null;
          slug?: string;
          sort_order?: number;
          status?: Database["public"]["Enums"]["content_status"];
          title?: string;
          updated_at?: string;
          urdu_title?: string | null;
        };
        Relationships: [];
      };
      units: {
        Row: {
          created_at: string;
          description: string | null;
          id: string;
          published_at: string | null;
          section_id: string;
          slug: string;
          sort_order: number;
          status: Database["public"]["Enums"]["content_status"];
          title: string;
          updated_at: string;
          urdu_title: string | null;
        };
        Insert: {
          created_at?: string;
          description?: string | null;
          id?: string;
          published_at?: string | null;
          section_id: string;
          slug: string;
          sort_order?: number;
          status?: Database["public"]["Enums"]["content_status"];
          title: string;
          updated_at?: string;
          urdu_title?: string | null;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          id?: string;
          published_at?: string | null;
          section_id?: string;
          slug?: string;
          sort_order?: number;
          status?: Database["public"]["Enums"]["content_status"];
          title?: string;
          updated_at?: string;
          urdu_title?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "units_section_id_fkey";
            columns: ["section_id"];
            isOneToOne: false;
            referencedRelation: "sections";
            referencedColumns: ["id"];
          },
        ];
      };
      user_roles: {
        Row: {
          created_at: string;
          granted_by: string | null;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Insert: {
          created_at?: string;
          granted_by?: string | null;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Update: {
          created_at?: string;
          granted_by?: string | null;
          role?: Database["public"]["Enums"]["app_role"];
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: {
      app_role: "admin" | "editor";
      confidence_level: "new" | "beginner" | "intermediate" | "advanced";
      content_status: "draft" | "published" | "archived";
      motion_preference: "system" | "reduced" | "full";
      starting_point: "alphabet" | "checkpoint";
      urdu_text_size: "small" | "medium" | "large";
    };
    CompositeTypes: { [_ in never]: never };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;
type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer Row;
    }
    ? Row
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer Row;
      }
      ? Row
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer Insert;
    }
    ? Insert
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer Insert;
      }
      ? Insert
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer Update;
    }
    ? Update
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer Update;
      }
      ? Update
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "editor"],
      confidence_level: ["new", "beginner", "intermediate", "advanced"],
      content_status: ["draft", "published", "archived"],
      motion_preference: ["system", "reduced", "full"],
      starting_point: ["alphabet", "checkpoint"],
      urdu_text_size: ["small", "medium", "large"],
    },
  },
} as const;
