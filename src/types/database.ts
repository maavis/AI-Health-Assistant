export const AGE_RANGES = [
  "18-24",
  "25-34",
  "35-44",
  "45-54",
  "55-64",
  "65+",
] as const;

export type AgeRange = (typeof AGE_RANGES)[number];

export const BIOLOGICAL_SEX_OPTIONS = [
  "female",
  "male",
  "other",
  "prefer_not_to_say",
] as const;

export type BiologicalSex = (typeof BIOLOGICAL_SEX_OPTIONS)[number];

export const BLOOD_TYPES = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "0+",
  "0-",
  "unknown",
] as const;

export type BloodType = (typeof BLOOD_TYPES)[number];

export const CHAT_MESSAGE_ROLES = ["user", "assistant"] as const;

export type ChatMessageRole = (typeof CHAT_MESSAGE_ROLES)[number];

export const REPORT_SEVERITIES = [
  "mild",
  "moderate",
  "severe",
  "unspecified",
] as const;

export type ReportSeverity = (typeof REPORT_SEVERITIES)[number];

export type ProfileRow = {
  id: string;
  full_name: string;
  kvkk_consent_at: string | null;
  created_at: string;
  updated_at: string;
};

export type HealthProfileRow = {
  id: string;
  user_id: string;
  age_range: AgeRange | null;
  biological_sex: BiologicalSex | null;
  blood_type: BloodType | null;
  allergies: string[];
  chronic_conditions: string[];
  medications: string[];
  emergency_note: string;
  created_at: string;
  updated_at: string;
};

export type ChatSessionRow = {
  id: string;
  user_id: string;
  title: string;
  has_emergency_flag: boolean;
  created_at: string;
  updated_at: string;
};

export type ChatMessageRow = {
  id: string;
  session_id: string;
  user_id: string;
  role: ChatMessageRole;
  content: string;
  emergency_category: string | null;
  created_at: string;
};

export type HealthReportRow = {
  id: string;
  user_id: string;
  conversation_id: string | null;
  title: string;
  summary: string;
  symptoms: string[];
  symptom_duration: string;
  severity: ReportSeverity;
  medical_history: string;
  medications: string[];
  additional_notes: string;
  created_at: string;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: {
          id: string;
          full_name?: string;
          kvkk_consent_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string;
          kvkk_consent_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      health_profiles: {
        Row: HealthProfileRow;
        Insert: {
          id?: string;
          user_id: string;
          age_range?: AgeRange | null;
          biological_sex?: BiologicalSex | null;
          blood_type?: BloodType | null;
          allergies?: string[];
          chronic_conditions?: string[];
          medications?: string[];
          emergency_note?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          age_range?: AgeRange | null;
          biological_sex?: BiologicalSex | null;
          blood_type?: BloodType | null;
          allergies?: string[];
          chronic_conditions?: string[];
          medications?: string[];
          emergency_note?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      chat_sessions: {
        Row: ChatSessionRow;
        Insert: {
          id?: string;
          user_id: string;
          title?: string;
          has_emergency_flag?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          has_emergency_flag?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      chat_messages: {
        Row: ChatMessageRow;
        Insert: {
          id?: string;
          session_id: string;
          user_id: string;
          role: ChatMessageRole;
          content: string;
          emergency_category?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          session_id?: string;
          user_id?: string;
          role?: ChatMessageRole;
          content?: string;
          emergency_category?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      health_reports: {
        Row: HealthReportRow;
        Insert: {
          id?: string;
          user_id: string;
          conversation_id?: string | null;
          title: string;
          summary: string;
          symptoms?: string[];
          symptom_duration?: string;
          severity?: ReportSeverity;
          medical_history?: string;
          medications?: string[];
          additional_notes?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          conversation_id?: string | null;
          title?: string;
          summary?: string;
          symptoms?: string[];
          symptom_duration?: string;
          severity?: ReportSeverity;
          medical_history?: string;
          medications?: string[];
          additional_notes?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
