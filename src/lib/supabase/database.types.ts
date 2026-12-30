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
      answer_events: {
        Row: {
          answer_option_id: string | null;
          attempt_id: string;
          attempt_question_id: string;
          created_at: string;
          exercise_id: string;
          hint_used: boolean;
          id: string;
          is_correct: boolean;
          lives_lost: number;
          response_time_ms: number | null;
          roman_support_used: boolean;
          submitted_answer: Json | null;
        };
        Insert: {
          answer_option_id?: string | null;
          attempt_id: string;
          attempt_question_id: string;
          created_at?: string;
          exercise_id: string;
          hint_used?: boolean;
          id?: string;
          is_correct: boolean;
          lives_lost?: number;
          response_time_ms?: number | null;
          roman_support_used?: boolean;
          submitted_answer?: Json | null;
        };
        Update: {
          answer_option_id?: string | null;
          attempt_id?: string;
          attempt_question_id?: string;
          created_at?: string;
          exercise_id?: string;
          hint_used?: boolean;
          id?: string;
          is_correct?: boolean;
          lives_lost?: number;
          response_time_ms?: number | null;
          roman_support_used?: boolean;
          submitted_answer?: Json | null;
        };
        Relationships: [
          {
            foreignKeyName: "answer_events_answer_option_id_fkey";
            columns: ["answer_option_id"];
            isOneToOne: false;
            referencedRelation: "answer_options";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "answer_events_attempt_id_fkey";
            columns: ["attempt_id"];
            isOneToOne: false;
            referencedRelation: "lesson_attempts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "answer_events_attempt_question_id_fkey";
            columns: ["attempt_question_id"];
            isOneToOne: false;
            referencedRelation: "attempt_questions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "answer_events_exercise_id_fkey";
            columns: ["exercise_id"];
            isOneToOne: false;
            referencedRelation: "exercises";
            referencedColumns: ["id"];
          },
        ];
      };
      answer_options: {
        Row: {
          created_at: string;
          english_text: string | null;
          exercise_id: string;
          feedback: string | null;
          id: string;
          image_asset_id: string | null;
          is_correct: boolean;
          normal_audio_asset_id: string | null;
          roman_urdu: string | null;
          slow_audio_asset_id: string | null;
          sort_order: number;
          updated_at: string;
          urdu_text: string | null;
        };
        Insert: {
          created_at?: string;
          english_text?: string | null;
          exercise_id: string;
          feedback?: string | null;
          id?: string;
          image_asset_id?: string | null;
          is_correct?: boolean;
          normal_audio_asset_id?: string | null;
          roman_urdu?: string | null;
          slow_audio_asset_id?: string | null;
          sort_order: number;
          updated_at?: string;
          urdu_text?: string | null;
        };
        Update: {
          created_at?: string;
          english_text?: string | null;
          exercise_id?: string;
          feedback?: string | null;
          id?: string;
          image_asset_id?: string | null;
          is_correct?: boolean;
          normal_audio_asset_id?: string | null;
          roman_urdu?: string | null;
          slow_audio_asset_id?: string | null;
          sort_order?: number;
          updated_at?: string;
          urdu_text?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "answer_options_exercise_id_fkey";
            columns: ["exercise_id"];
            isOneToOne: false;
            referencedRelation: "exercises";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "answer_options_image_asset_id_fkey";
            columns: ["image_asset_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "answer_options_normal_audio_asset_id_fkey";
            columns: ["normal_audio_asset_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "answer_options_slow_audio_asset_id_fkey";
            columns: ["slow_audio_asset_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
        ];
      };
      assessment_attempts: {
        Row: {
          accuracy: number;
          assessment_id: string;
          created_at: string;
          id: string;
          lesson_attempt_id: string;
          passed: boolean;
          user_id: string;
          weak_areas: Database["public"]["Enums"]["skill_area"][];
        };
        Insert: {
          accuracy: number;
          assessment_id: string;
          created_at?: string;
          id?: string;
          lesson_attempt_id: string;
          passed: boolean;
          user_id: string;
          weak_areas?: Database["public"]["Enums"]["skill_area"][];
        };
        Update: {
          accuracy?: number;
          assessment_id?: string;
          created_at?: string;
          id?: string;
          lesson_attempt_id?: string;
          passed?: boolean;
          user_id?: string;
          weak_areas?: Database["public"]["Enums"]["skill_area"][];
        };
        Relationships: [
          {
            foreignKeyName: "assessment_attempts_assessment_id_fkey";
            columns: ["assessment_id"];
            isOneToOne: false;
            referencedRelation: "assessments";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "assessment_attempts_lesson_attempt_id_fkey";
            columns: ["lesson_attempt_id"];
            isOneToOne: true;
            referencedRelation: "lesson_attempts";
            referencedColumns: ["id"];
          },
        ];
      };
      assessment_coverage: {
        Row: {
          assessment_id: string;
          created_at: string;
          minimum_questions: number;
          skill_area: Database["public"]["Enums"]["skill_area"];
          weight: number;
        };
        Insert: {
          assessment_id: string;
          created_at?: string;
          minimum_questions: number;
          skill_area: Database["public"]["Enums"]["skill_area"];
          weight: number;
        };
        Update: {
          assessment_id?: string;
          created_at?: string;
          minimum_questions?: number;
          skill_area?: Database["public"]["Enums"]["skill_area"];
          weight?: number;
        };
        Relationships: [
          {
            foreignKeyName: "assessment_coverage_assessment_id_fkey";
            columns: ["assessment_id"];
            isOneToOne: false;
            referencedRelation: "assessments";
            referencedColumns: ["id"];
          },
        ];
      };
      assessment_exercises: {
        Row: {
          assessment_id: string;
          created_at: string;
          exercise_id: string;
          sort_order: number;
        };
        Insert: {
          assessment_id: string;
          created_at?: string;
          exercise_id: string;
          sort_order: number;
        };
        Update: {
          assessment_id?: string;
          created_at?: string;
          exercise_id?: string;
          sort_order?: number;
        };
        Relationships: [
          {
            foreignKeyName: "assessment_exercises_assessment_id_fkey";
            columns: ["assessment_id"];
            isOneToOne: false;
            referencedRelation: "assessments";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "assessment_exercises_exercise_id_fkey";
            columns: ["exercise_id"];
            isOneToOne: false;
            referencedRelation: "exercises";
            referencedColumns: ["id"];
          },
        ];
      };
      assessments: {
        Row: {
          assessment_kind: Database["public"]["Enums"]["assessment_kind"];
          created_at: string;
          failure_guidance: string | null;
          id: string;
          lesson_id: string;
          max_lives: number;
          passing_percentage: number;
          published_at: string | null;
          section_id: string;
          slug: string;
          status: Database["public"]["Enums"]["content_status"];
          title: string;
          unlocks_section_id: string | null;
          updated_at: string;
        };
        Insert: {
          assessment_kind: Database["public"]["Enums"]["assessment_kind"];
          created_at?: string;
          failure_guidance?: string | null;
          id?: string;
          lesson_id: string;
          max_lives?: number;
          passing_percentage: number;
          published_at?: string | null;
          section_id: string;
          slug: string;
          status?: Database["public"]["Enums"]["content_status"];
          title: string;
          unlocks_section_id?: string | null;
          updated_at?: string;
        };
        Update: {
          assessment_kind?: Database["public"]["Enums"]["assessment_kind"];
          created_at?: string;
          failure_guidance?: string | null;
          id?: string;
          lesson_id?: string;
          max_lives?: number;
          passing_percentage?: number;
          published_at?: string | null;
          section_id?: string;
          slug?: string;
          status?: Database["public"]["Enums"]["content_status"];
          title?: string;
          unlocks_section_id?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "assessments_lesson_id_fkey";
            columns: ["lesson_id"];
            isOneToOne: true;
            referencedRelation: "lessons";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "assessments_section_id_fkey";
            columns: ["section_id"];
            isOneToOne: false;
            referencedRelation: "sections";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "assessments_unlocks_section_id_fkey";
            columns: ["unlocks_section_id"];
            isOneToOne: false;
            referencedRelation: "sections";
            referencedColumns: ["id"];
          },
        ];
      };
      attempt_questions: {
        Row: {
          answered_at: string | null;
          attempt_id: string;
          created_at: string;
          exercise_id: string;
          id: string;
          occurrence: number;
          queue_position: number;
          status: Database["public"]["Enums"]["attempt_question_status"];
        };
        Insert: {
          answered_at?: string | null;
          attempt_id: string;
          created_at?: string;
          exercise_id: string;
          id?: string;
          occurrence?: number;
          queue_position: number;
          status?: Database["public"]["Enums"]["attempt_question_status"];
        };
        Update: {
          answered_at?: string | null;
          attempt_id?: string;
          created_at?: string;
          exercise_id?: string;
          id?: string;
          occurrence?: number;
          queue_position?: number;
          status?: Database["public"]["Enums"]["attempt_question_status"];
        };
        Relationships: [
          {
            foreignKeyName: "attempt_questions_attempt_id_fkey";
            columns: ["attempt_id"];
            isOneToOne: false;
            referencedRelation: "lesson_attempts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "attempt_questions_exercise_id_fkey";
            columns: ["exercise_id"];
            isOneToOne: false;
            referencedRelation: "exercises";
            referencedColumns: ["id"];
          },
        ];
      };
      content_reports: {
        Row: {
          attempt_question_id: string;
          created_at: string;
          details: string;
          id: string;
          reason: string;
          user_id: string;
        };
        Insert: {
          attempt_question_id: string;
          created_at?: string;
          details: string;
          id?: string;
          reason: string;
          user_id: string;
        };
        Update: {
          attempt_question_id?: string;
          created_at?: string;
          details?: string;
          id?: string;
          reason?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "content_reports_attempt_question_id_fkey";
            columns: ["attempt_question_id"];
            isOneToOne: false;
            referencedRelation: "attempt_questions";
            referencedColumns: ["id"];
          },
        ];
      };
      content_versions: {
        Row: {
          change_summary: string | null;
          created_at: string;
          created_by: string | null;
          entity_id: string;
          entity_type: Database["public"]["Enums"]["content_entity_type"];
          id: string;
          snapshot: Json;
          version_number: number;
        };
        Insert: {
          change_summary?: string | null;
          created_at?: string;
          created_by?: string | null;
          entity_id: string;
          entity_type: Database["public"]["Enums"]["content_entity_type"];
          id?: string;
          snapshot: Json;
          version_number: number;
        };
        Update: {
          change_summary?: string | null;
          created_at?: string;
          created_by?: string | null;
          entity_id?: string;
          entity_type?: Database["public"]["Enums"]["content_entity_type"];
          id?: string;
          snapshot?: Json;
          version_number?: number;
        };
        Relationships: [];
      };
      exercise_accepted_answers: {
        Row: {
          answer: string;
          exercise_id: string;
        };
        Insert: {
          answer: string;
          exercise_id: string;
        };
        Update: {
          answer?: string;
          exercise_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "exercise_accepted_answers_exercise_id_fkey";
            columns: ["exercise_id"];
            isOneToOne: false;
            referencedRelation: "exercises";
            referencedColumns: ["id"];
          },
        ];
      };
      exercise_pairs: {
        Row: {
          exercise_id: string;
          id: string;
          left_text: string;
          right_key: string;
          right_text: string;
          sort_order: number;
        };
        Insert: {
          exercise_id: string;
          id?: string;
          left_text: string;
          right_key?: string;
          right_text: string;
          sort_order: number;
        };
        Update: {
          exercise_id?: string;
          id?: string;
          left_text?: string;
          right_key?: string;
          right_text?: string;
          sort_order?: number;
        };
        Relationships: [
          {
            foreignKeyName: "exercise_pairs_exercise_id_fkey";
            columns: ["exercise_id"];
            isOneToOne: false;
            referencedRelation: "exercises";
            referencedColumns: ["id"];
          },
        ];
      };
      exercises: {
        Row: {
          config: Json;
          created_at: string;
          difficulty: number;
          exercise_type: Database["public"]["Enums"]["exercise_type"];
          id: string;
          instructions: string | null;
          lesson_id: string;
          normal_audio_asset_id: string | null;
          prompt_english: string | null;
          prompt_roman_urdu: string | null;
          prompt_urdu: string | null;
          published_at: string | null;
          slow_audio_asset_id: string | null;
          slug: string;
          sort_order: number;
          status: Database["public"]["Enums"]["content_status"];
          updated_at: string;
        };
        Insert: {
          config?: Json;
          created_at?: string;
          difficulty?: number;
          exercise_type: Database["public"]["Enums"]["exercise_type"];
          id?: string;
          instructions?: string | null;
          lesson_id: string;
          normal_audio_asset_id?: string | null;
          prompt_english?: string | null;
          prompt_roman_urdu?: string | null;
          prompt_urdu?: string | null;
          published_at?: string | null;
          slow_audio_asset_id?: string | null;
          slug: string;
          sort_order: number;
          status?: Database["public"]["Enums"]["content_status"];
          updated_at?: string;
        };
        Update: {
          config?: Json;
          created_at?: string;
          difficulty?: number;
          exercise_type?: Database["public"]["Enums"]["exercise_type"];
          id?: string;
          instructions?: string | null;
          lesson_id?: string;
          normal_audio_asset_id?: string | null;
          prompt_english?: string | null;
          prompt_roman_urdu?: string | null;
          prompt_urdu?: string | null;
          published_at?: string | null;
          slow_audio_asset_id?: string | null;
          slug?: string;
          sort_order?: number;
          status?: Database["public"]["Enums"]["content_status"];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "exercises_lesson_id_fkey";
            columns: ["lesson_id"];
            isOneToOne: false;
            referencedRelation: "lessons";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "exercises_normal_audio_asset_id_fkey";
            columns: ["normal_audio_asset_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "exercises_slow_audio_asset_id_fkey";
            columns: ["slow_audio_asset_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
        ];
      };
      grammar_concepts: {
        Row: {
          created_at: string;
          difficulty: number;
          id: string;
          name: string;
          published_at: string | null;
          short_explanation: string;
          slug: string;
          status: Database["public"]["Enums"]["content_status"];
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          difficulty?: number;
          id?: string;
          name: string;
          published_at?: string | null;
          short_explanation: string;
          slug: string;
          status?: Database["public"]["Enums"]["content_status"];
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          difficulty?: number;
          id?: string;
          name?: string;
          published_at?: string | null;
          short_explanation?: string;
          slug?: string;
          status?: Database["public"]["Enums"]["content_status"];
          updated_at?: string;
        };
        Relationships: [];
      };
      grammar_examples: {
        Row: {
          created_at: string;
          english_text: string;
          explanation: string | null;
          grammar_concept_id: string;
          id: string;
          normal_audio_asset_id: string | null;
          roman_urdu: string | null;
          slow_audio_asset_id: string | null;
          sort_order: number;
          urdu_text: string;
        };
        Insert: {
          created_at?: string;
          english_text: string;
          explanation?: string | null;
          grammar_concept_id: string;
          id?: string;
          normal_audio_asset_id?: string | null;
          roman_urdu?: string | null;
          slow_audio_asset_id?: string | null;
          sort_order: number;
          urdu_text: string;
        };
        Update: {
          created_at?: string;
          english_text?: string;
          explanation?: string | null;
          grammar_concept_id?: string;
          id?: string;
          normal_audio_asset_id?: string | null;
          roman_urdu?: string | null;
          slow_audio_asset_id?: string | null;
          sort_order?: number;
          urdu_text?: string;
        };
        Relationships: [
          {
            foreignKeyName: "grammar_examples_grammar_concept_id_fkey";
            columns: ["grammar_concept_id"];
            isOneToOne: false;
            referencedRelation: "grammar_concepts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "grammar_examples_normal_audio_asset_id_fkey";
            columns: ["normal_audio_asset_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "grammar_examples_slow_audio_asset_id_fkey";
            columns: ["slow_audio_asset_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
        ];
      };
      learner_preferences: {
        Row: {
          confidence_level: Database["public"]["Enums"]["confidence_level"];
          created_at: string;
          daily_goal_minutes: number;
          study_timezone: string | null;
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
          study_timezone?: string | null;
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
          study_timezone?: string | null;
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
      learner_stats: {
        Row: {
          created_at: string;
          current_streak: number;
          last_activity_date: string | null;
          total_xp: number;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          current_streak?: number;
          last_activity_date?: string | null;
          total_xp?: number;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          current_streak?: number;
          last_activity_date?: string | null;
          total_xp?: number;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      lesson_attempts: {
        Row: {
          accuracy: number | null;
          correct_answers: number;
          created_at: string;
          elapsed_seconds: number | null;
          ended_at: string | null;
          id: string;
          practice_mode: string | null;
          initial_lives: number;
          lesson_id: string;
          lives_lost: number;
          lives_remaining: number;
          started_at: string;
          status: Database["public"]["Enums"]["lesson_attempt_status"];
          total_answers: number;
          updated_at: string;
          user_id: string;
          xp_earned: number;
        };
        Insert: {
          accuracy?: number | null;
          correct_answers?: number;
          created_at?: string;
          elapsed_seconds?: number | null;
          ended_at?: string | null;
          id?: string;
          practice_mode?: string | null;
          initial_lives?: number;
          lesson_id: string;
          lives_lost?: number;
          lives_remaining?: number;
          started_at?: string;
          status?: Database["public"]["Enums"]["lesson_attempt_status"];
          total_answers?: number;
          updated_at?: string;
          user_id: string;
          xp_earned?: number;
        };
        Update: {
          accuracy?: number | null;
          correct_answers?: number;
          created_at?: string;
          elapsed_seconds?: number | null;
          ended_at?: string | null;
          id?: string;
          practice_mode?: string | null;
          initial_lives?: number;
          lesson_id?: string;
          lives_lost?: number;
          lives_remaining?: number;
          started_at?: string;
          status?: Database["public"]["Enums"]["lesson_attempt_status"];
          total_answers?: number;
          updated_at?: string;
          user_id?: string;
          xp_earned?: number;
        };
        Relationships: [
          {
            foreignKeyName: "lesson_attempts_lesson_id_fkey";
            columns: ["lesson_id"];
            isOneToOne: false;
            referencedRelation: "lessons";
            referencedColumns: ["id"];
          },
        ];
      };
      lesson_grammar_concepts: {
        Row: {
          created_at: string;
          grammar_concept_id: string;
          is_new: boolean;
          lesson_id: string;
          sort_order: number;
        };
        Insert: {
          created_at?: string;
          grammar_concept_id: string;
          is_new?: boolean;
          lesson_id: string;
          sort_order: number;
        };
        Update: {
          created_at?: string;
          grammar_concept_id?: string;
          is_new?: boolean;
          lesson_id?: string;
          sort_order?: number;
        };
        Relationships: [
          {
            foreignKeyName: "lesson_grammar_concepts_grammar_concept_id_fkey";
            columns: ["grammar_concept_id"];
            isOneToOne: false;
            referencedRelation: "grammar_concepts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lesson_grammar_concepts_lesson_id_fkey";
            columns: ["lesson_id"];
            isOneToOne: false;
            referencedRelation: "lessons";
            referencedColumns: ["id"];
          },
        ];
      };
      lesson_progress: {
        Row: {
          best_accuracy: number;
          completion_count: number;
          first_completed_at: string;
          latest_completed_at: string;
          lesson_id: string;
          total_xp_earned: number;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          best_accuracy: number;
          completion_count?: number;
          first_completed_at?: string;
          latest_completed_at?: string;
          lesson_id: string;
          total_xp_earned?: number;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          best_accuracy?: number;
          completion_count?: number;
          first_completed_at?: string;
          latest_completed_at?: string;
          lesson_id?: string;
          total_xp_earned?: number;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "lesson_progress_lesson_id_fkey";
            columns: ["lesson_id"];
            isOneToOne: false;
            referencedRelation: "lessons";
            referencedColumns: ["id"];
          },
        ];
      };
      lesson_letters: {
        Row: { lesson_id: string; letter_id: string };
        Insert: { lesson_id: string; letter_id: string };
        Update: { lesson_id?: string; letter_id?: string };
        Relationships: [
          {
            foreignKeyName: "lesson_letters_lesson_id_fkey";
            columns: ["lesson_id"];
            isOneToOne: false;
            referencedRelation: "lessons";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lesson_letters_letter_id_fkey";
            columns: ["letter_id"];
            isOneToOne: false;
            referencedRelation: "letters";
            referencedColumns: ["id"];
          },
        ];
      };
      lesson_skills: {
        Row: {
          created_at: string;
          is_primary: boolean;
          lesson_id: string;
          skill_area: Database["public"]["Enums"]["skill_area"];
          weight: number;
        };
        Insert: {
          created_at?: string;
          is_primary?: boolean;
          lesson_id: string;
          skill_area: Database["public"]["Enums"]["skill_area"];
          weight: number;
        };
        Update: {
          created_at?: string;
          is_primary?: boolean;
          lesson_id?: string;
          skill_area?: Database["public"]["Enums"]["skill_area"];
          weight?: number;
        };
        Relationships: [
          {
            foreignKeyName: "lesson_skills_lesson_id_fkey";
            columns: ["lesson_id"];
            isOneToOne: false;
            referencedRelation: "lessons";
            referencedColumns: ["id"];
          },
        ];
      };
      lesson_vocabulary: {
        Row: {
          created_at: string;
          is_new: boolean;
          lesson_id: string;
          sort_order: number;
          vocabulary_item_id: string;
        };
        Insert: {
          created_at?: string;
          is_new?: boolean;
          lesson_id: string;
          sort_order: number;
          vocabulary_item_id: string;
        };
        Update: {
          created_at?: string;
          is_new?: boolean;
          lesson_id?: string;
          sort_order?: number;
          vocabulary_item_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "lesson_vocabulary_lesson_id_fkey";
            columns: ["lesson_id"];
            isOneToOne: false;
            referencedRelation: "lessons";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lesson_vocabulary_vocabulary_item_id_fkey";
            columns: ["vocabulary_item_id"];
            isOneToOne: false;
            referencedRelation: "vocabulary_items";
            referencedColumns: ["id"];
          },
        ];
      };
      lessons: {
        Row: {
          created_at: string;
          description: string | null;
          difficulty: number;
          estimated_minutes: number;
          id: string;
          lesson_kind: Database["public"]["Enums"]["lesson_kind"];
          objective: string | null;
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
          difficulty?: number;
          estimated_minutes?: number;
          id?: string;
          lesson_kind?: Database["public"]["Enums"]["lesson_kind"];
          objective?: string | null;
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
          difficulty?: number;
          estimated_minutes?: number;
          id?: string;
          lesson_kind?: Database["public"]["Enums"]["lesson_kind"];
          objective?: string | null;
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
      letter_examples: {
        Row: {
          created_at: string;
          letter_id: string;
          sort_order: number;
          vocabulary_item_id: string;
        };
        Insert: {
          created_at?: string;
          letter_id: string;
          sort_order: number;
          vocabulary_item_id: string;
        };
        Update: {
          created_at?: string;
          letter_id?: string;
          sort_order?: number;
          vocabulary_item_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "letter_examples_letter_id_fkey";
            columns: ["letter_id"];
            isOneToOne: false;
            referencedRelation: "letters";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "letter_examples_vocabulary_item_id_fkey";
            columns: ["vocabulary_item_id"];
            isOneToOne: false;
            referencedRelation: "vocabulary_items";
            referencedColumns: ["id"];
          },
        ];
      };
      letter_sounds: {
        Row: {
          created_at: string;
          id: string;
          ipa: string | null;
          label: string;
          letter_id: string;
          normal_audio_asset_id: string | null;
          romanization: string;
          slow_audio_asset_id: string | null;
          sort_order: number;
        };
        Insert: {
          created_at?: string;
          id?: string;
          ipa?: string | null;
          label: string;
          letter_id: string;
          normal_audio_asset_id?: string | null;
          romanization: string;
          slow_audio_asset_id?: string | null;
          sort_order: number;
        };
        Update: {
          created_at?: string;
          id?: string;
          ipa?: string | null;
          label?: string;
          letter_id?: string;
          normal_audio_asset_id?: string | null;
          romanization?: string;
          slow_audio_asset_id?: string | null;
          sort_order?: number;
        };
        Relationships: [
          {
            foreignKeyName: "letter_sounds_letter_id_fkey";
            columns: ["letter_id"];
            isOneToOne: false;
            referencedRelation: "letters";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "letter_sounds_normal_audio_asset_id_fkey";
            columns: ["normal_audio_asset_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "letter_sounds_slow_audio_asset_id_fkey";
            columns: ["slow_audio_asset_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
        ];
      };
      letters: {
        Row: {
          character: string;
          created_at: string;
          difficulty: number;
          final_form: string | null;
          id: string;
          initial_form: string | null;
          isolated_form: string | null;
          joining_behavior: Database["public"]["Enums"]["letter_joining_behavior"];
          medial_form: string | null;
          published_at: string | null;
          roman_name: string;
          slug: string;
          status: Database["public"]["Enums"]["content_status"];
          updated_at: string;
          urdu_name: string;
        };
        Insert: {
          character: string;
          created_at?: string;
          difficulty?: number;
          final_form?: string | null;
          id?: string;
          initial_form?: string | null;
          isolated_form?: string | null;
          joining_behavior: Database["public"]["Enums"]["letter_joining_behavior"];
          medial_form?: string | null;
          published_at?: string | null;
          roman_name: string;
          slug: string;
          status?: Database["public"]["Enums"]["content_status"];
          updated_at?: string;
          urdu_name: string;
        };
        Update: {
          character?: string;
          created_at?: string;
          difficulty?: number;
          final_form?: string | null;
          id?: string;
          initial_form?: string | null;
          isolated_form?: string | null;
          joining_behavior?: Database["public"]["Enums"]["letter_joining_behavior"];
          medial_form?: string | null;
          published_at?: string | null;
          roman_name?: string;
          slug?: string;
          status?: Database["public"]["Enums"]["content_status"];
          updated_at?: string;
          urdu_name?: string;
        };
        Relationships: [];
      };
      media_assets: {
        Row: {
          alt_text: string | null;
          asset_type: Database["public"]["Enums"]["media_asset_type"];
          byte_size: number;
          created_at: string;
          duration_ms: number | null;
          height_px: number | null;
          id: string;
          mime_type: string;
          published_at: string | null;
          slug: string;
          status: Database["public"]["Enums"]["content_status"];
          storage_bucket: string;
          storage_path: string;
          transcript: string | null;
          updated_at: string;
          width_px: number | null;
        };
        Insert: {
          alt_text?: string | null;
          asset_type: Database["public"]["Enums"]["media_asset_type"];
          byte_size: number;
          created_at?: string;
          duration_ms?: number | null;
          height_px?: number | null;
          id?: string;
          mime_type: string;
          published_at?: string | null;
          slug: string;
          status?: Database["public"]["Enums"]["content_status"];
          storage_bucket: string;
          storage_path: string;
          transcript?: string | null;
          updated_at?: string;
          width_px?: number | null;
        };
        Update: {
          alt_text?: string | null;
          asset_type?: Database["public"]["Enums"]["media_asset_type"];
          byte_size?: number;
          created_at?: string;
          duration_ms?: number | null;
          height_px?: number | null;
          id?: string;
          mime_type?: string;
          published_at?: string | null;
          slug?: string;
          status?: Database["public"]["Enums"]["content_status"];
          storage_bucket?: string;
          storage_path?: string;
          transcript?: string | null;
          updated_at?: string;
          width_px?: number | null;
        };
        Relationships: [];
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
      stories: {
        Row: {
          created_at: string;
          description: string | null;
          difficulty: number;
          id: string;
          lesson_id: string | null;
          published_at: string | null;
          section_id: string | null;
          slug: string;
          status: Database["public"]["Enums"]["content_status"];
          title: string;
          track_id: string | null;
          updated_at: string;
          urdu_title: string | null;
        };
        Insert: {
          created_at?: string;
          description?: string | null;
          difficulty?: number;
          id?: string;
          lesson_id?: string | null;
          published_at?: string | null;
          section_id?: string | null;
          slug: string;
          status?: Database["public"]["Enums"]["content_status"];
          title: string;
          track_id?: string | null;
          updated_at?: string;
          urdu_title?: string | null;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          difficulty?: number;
          id?: string;
          lesson_id?: string | null;
          published_at?: string | null;
          section_id?: string | null;
          slug?: string;
          status?: Database["public"]["Enums"]["content_status"];
          title?: string;
          track_id?: string | null;
          updated_at?: string;
          urdu_title?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "stories_lesson_id_fkey";
            columns: ["lesson_id"];
            isOneToOne: true;
            referencedRelation: "lessons";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "stories_section_id_fkey";
            columns: ["section_id"];
            isOneToOne: false;
            referencedRelation: "sections";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "stories_track_id_fkey";
            columns: ["track_id"];
            isOneToOne: false;
            referencedRelation: "tracks";
            referencedColumns: ["id"];
          },
        ];
      };
      story_progress: {
        Row: {
          best_accuracy: number;
          completion_count: number;
          first_completed_at: string;
          latest_completed_at: string;
          story_id: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          best_accuracy: number;
          completion_count?: number;
          first_completed_at?: string;
          latest_completed_at?: string;
          story_id: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          best_accuracy?: number;
          completion_count?: number;
          first_completed_at?: string;
          latest_completed_at?: string;
          story_id?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "story_progress_story_id_fkey";
            columns: ["story_id"];
            isOneToOne: false;
            referencedRelation: "stories";
            referencedColumns: ["id"];
          },
        ];
      };
      story_questions: {
        Row: {
          created_at: string;
          exercise_id: string;
          sort_order: number;
          story_id: string;
          story_segment_id: string | null;
        };
        Insert: {
          created_at?: string;
          exercise_id: string;
          sort_order: number;
          story_id: string;
          story_segment_id?: string | null;
        };
        Update: {
          created_at?: string;
          exercise_id?: string;
          sort_order?: number;
          story_id?: string;
          story_segment_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "story_questions_exercise_id_fkey";
            columns: ["exercise_id"];
            isOneToOne: true;
            referencedRelation: "exercises";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "story_questions_story_id_fkey";
            columns: ["story_id"];
            isOneToOne: false;
            referencedRelation: "stories";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "story_questions_story_segment_id_fkey";
            columns: ["story_segment_id"];
            isOneToOne: false;
            referencedRelation: "story_segments";
            referencedColumns: ["id"];
          },
        ];
      };
      story_segments: {
        Row: {
          created_at: string;
          english_text: string | null;
          id: string;
          normal_audio_asset_id: string | null;
          roman_urdu: string | null;
          slow_audio_asset_id: string | null;
          sort_order: number;
          story_id: string;
          updated_at: string;
          urdu_text: string;
        };
        Insert: {
          created_at?: string;
          english_text?: string | null;
          id?: string;
          normal_audio_asset_id?: string | null;
          roman_urdu?: string | null;
          slow_audio_asset_id?: string | null;
          sort_order: number;
          story_id: string;
          updated_at?: string;
          urdu_text: string;
        };
        Update: {
          created_at?: string;
          english_text?: string | null;
          id?: string;
          normal_audio_asset_id?: string | null;
          roman_urdu?: string | null;
          slow_audio_asset_id?: string | null;
          sort_order?: number;
          story_id?: string;
          updated_at?: string;
          urdu_text?: string;
        };
        Relationships: [
          {
            foreignKeyName: "story_segments_normal_audio_asset_id_fkey";
            columns: ["normal_audio_asset_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "story_segments_slow_audio_asset_id_fkey";
            columns: ["slow_audio_asset_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "story_segments_story_id_fkey";
            columns: ["story_id"];
            isOneToOne: false;
            referencedRelation: "stories";
            referencedColumns: ["id"];
          },
        ];
      };
      tags: {
        Row: {
          created_at: string;
          description: string | null;
          id: string;
          label: string;
          published_at: string | null;
          slug: string;
          status: Database["public"]["Enums"]["content_status"];
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          description?: string | null;
          id?: string;
          label: string;
          published_at?: string | null;
          slug: string;
          status?: Database["public"]["Enums"]["content_status"];
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          id?: string;
          label?: string;
          published_at?: string | null;
          slug?: string;
          status?: Database["public"]["Enums"]["content_status"];
          updated_at?: string;
        };
        Relationships: [];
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
      vocabulary_alternatives: {
        Row: {
          alternative_kind: Database["public"]["Enums"]["vocabulary_alternative_kind"];
          created_at: string;
          id: string;
          value: string;
          vocabulary_item_id: string;
        };
        Insert: {
          alternative_kind: Database["public"]["Enums"]["vocabulary_alternative_kind"];
          created_at?: string;
          id?: string;
          value: string;
          vocabulary_item_id: string;
        };
        Update: {
          alternative_kind?: Database["public"]["Enums"]["vocabulary_alternative_kind"];
          created_at?: string;
          id?: string;
          value?: string;
          vocabulary_item_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "vocabulary_alternatives_vocabulary_item_id_fkey";
            columns: ["vocabulary_item_id"];
            isOneToOne: false;
            referencedRelation: "vocabulary_items";
            referencedColumns: ["id"];
          },
        ];
      };
      vocabulary_items: {
        Row: {
          created_at: string;
          difficulty: number;
          english_meaning: string;
          id: string;
          image_asset_id: string | null;
          normal_audio_asset_id: string | null;
          part_of_speech: string | null;
          preferred_roman_urdu: string;
          published_at: string | null;
          slow_audio_asset_id: string | null;
          slug: string;
          status: Database["public"]["Enums"]["content_status"];
          updated_at: string;
          urdu_text: string;
        };
        Insert: {
          created_at?: string;
          difficulty?: number;
          english_meaning: string;
          id?: string;
          image_asset_id?: string | null;
          normal_audio_asset_id?: string | null;
          part_of_speech?: string | null;
          preferred_roman_urdu: string;
          published_at?: string | null;
          slow_audio_asset_id?: string | null;
          slug: string;
          status?: Database["public"]["Enums"]["content_status"];
          updated_at?: string;
          urdu_text: string;
        };
        Update: {
          created_at?: string;
          difficulty?: number;
          english_meaning?: string;
          id?: string;
          image_asset_id?: string | null;
          normal_audio_asset_id?: string | null;
          part_of_speech?: string | null;
          preferred_roman_urdu?: string;
          published_at?: string | null;
          slow_audio_asset_id?: string | null;
          slug?: string;
          status?: Database["public"]["Enums"]["content_status"];
          updated_at?: string;
          urdu_text?: string;
        };
        Relationships: [
          {
            foreignKeyName: "vocabulary_items_image_asset_id_fkey";
            columns: ["image_asset_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "vocabulary_items_normal_audio_asset_id_fkey";
            columns: ["normal_audio_asset_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "vocabulary_items_slow_audio_asset_id_fkey";
            columns: ["slow_audio_asset_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
        ];
      };
      vocabulary_tags: {
        Row: {
          created_at: string;
          tag_id: string;
          vocabulary_item_id: string;
        };
        Insert: {
          created_at?: string;
          tag_id: string;
          vocabulary_item_id: string;
        };
        Update: {
          created_at?: string;
          tag_id?: string;
          vocabulary_item_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "vocabulary_tags_tag_id_fkey";
            columns: ["tag_id"];
            isOneToOne: false;
            referencedRelation: "tags";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "vocabulary_tags_vocabulary_item_id_fkey";
            columns: ["vocabulary_item_id"];
            isOneToOne: false;
            referencedRelation: "vocabulary_items";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      authorize_media_upload: { Args: { extension: string }; Returns: string };
      app_ready: { Args: never; Returns: boolean };
      export_learner_data: { Args: never; Returns: Json };
      delete_my_account: {
        Args: { account_id: string; confirmation: string };
        Returns: boolean;
      };
      learner_analytics: { Args: { window_days?: number }; Returns: Json };
      admin_analytics: { Args: { window_days?: number }; Returns: Json };
      admin_curriculum: {
        Args: { command: string; expected?: number; payload?: Json };
        Returns: Json;
      };
      reward_summary: { Args: never; Returns: Json };
      weekly_leaderboard: {
        Args: never;
        Returns: { display_name: string; xp: number; place: number }[];
      };
      set_study_timezone: {
        Args: { zone_name: string; only_if_unset?: boolean };
        Returns: undefined;
      };
      practice_summary: { Args: never; Returns: Json };
      study_seconds_today: { Args: never; Returns: number };
      start_practice: { Args: { mode: string }; Returns: string };
      learning_access: {
        Args: never;
        Returns: {
          lesson_id: string;
          track_slug: string;
          track_title: string;
          last_started: string | null;
          path_state: string;
          pass_mark: number | null;
          lives: number;
        }[];
      };
      get_lesson_attempt_snapshot: {
        Args: { target_attempt_id: string };
        Returns: Json;
      };
      phase7_attempt_snapshot: {
        Args: { target_attempt_id: string };
        Returns: Json;
      };
      start_lesson_attempt: {
        Args: { target_lesson_id: string };
        Returns: string;
      };
      submit_exercise_answer: {
        Args: {
          response_time_ms?: number;
          submitted: Json;
          target_attempt_id: string;
          target_question_id: string;
          used_hint?: boolean;
          used_roman_support?: boolean;
        };
        Returns: Json;
      };
    };
    Enums: {
      app_role: "admin" | "editor";
      assessment_kind: "checkpoint" | "boss";
      attempt_question_status: "pending" | "correct" | "incorrect";
      confidence_level: "new" | "beginner" | "intermediate" | "advanced";
      content_entity_type:
        | "track"
        | "section"
        | "unit"
        | "lesson"
        | "exercise"
        | "vocabulary_item"
        | "letter"
        | "grammar_concept"
        | "story"
        | "assessment"
        | "media_asset";
      content_status: "draft" | "published" | "archived";
      exercise_type:
        | "choose_image"
        | "match_urdu_english"
        | "match_urdu_roman"
        | "arrange_sentence"
        | "select_missing_word"
        | "listen_choose"
        | "hear_word_select_meaning"
        | "identify_letter_sound"
        | "type_short_answer"
        | "passage_comprehension";
      lesson_attempt_status:
        "in_progress" | "completed" | "failed" | "abandoned";
      lesson_kind: "standard" | "story" | "checkpoint" | "boss";
      letter_joining_behavior: "joining" | "non_joining" | "conditional";
      media_asset_type: "image" | "audio_normal" | "audio_slow";
      motion_preference: "system" | "reduced" | "full";
      skill_area:
        "reading" | "listening" | "vocabulary" | "grammar" | "comprehension";
      starting_point: "alphabet" | "checkpoint";
      urdu_text_size: "small" | "medium" | "large";
      vocabulary_alternative_kind: "urdu" | "roman_urdu" | "english";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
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
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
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
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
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
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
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

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "editor"],
      assessment_kind: ["checkpoint", "boss"],
      attempt_question_status: ["pending", "correct", "incorrect"],
      confidence_level: ["new", "beginner", "intermediate", "advanced"],
      content_entity_type: [
        "track",
        "section",
        "unit",
        "lesson",
        "exercise",
        "vocabulary_item",
        "letter",
        "grammar_concept",
        "story",
        "assessment",
        "media_asset",
      ],
      content_status: ["draft", "published", "archived"],
      exercise_type: [
        "choose_image",
        "match_urdu_english",
        "match_urdu_roman",
        "arrange_sentence",
        "select_missing_word",
        "listen_choose",
        "hear_word_select_meaning",
        "identify_letter_sound",
        "type_short_answer",
        "passage_comprehension",
      ],
      lesson_attempt_status: [
        "in_progress",
        "completed",
        "failed",
        "abandoned",
      ],
      lesson_kind: ["standard", "story", "checkpoint", "boss"],
      letter_joining_behavior: ["joining", "non_joining", "conditional"],
      media_asset_type: ["image", "audio_normal", "audio_slow"],
      motion_preference: ["system", "reduced", "full"],
      skill_area: [
        "reading",
        "listening",
        "vocabulary",
        "grammar",
        "comprehension",
      ],
      starting_point: ["alphabet", "checkpoint"],
      urdu_text_size: ["small", "medium", "large"],
      vocabulary_alternative_kind: ["urdu", "roman_urdu", "english"],
    },
  },
} as const;
