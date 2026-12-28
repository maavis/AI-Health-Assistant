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

export const MEDICATION_ICON_TYPES = [
  "tablet",
  "capsule",
  "syrup",
  "drops",
  "injection",
  "inhaler",
  "ointment",
  "other",
] as const;

export type MedicationIconType = (typeof MEDICATION_ICON_TYPES)[number];

export const MEDICATION_TIME_SLOTS = [
  "morning",
  "noon",
  "evening",
  "night",
] as const;

export type MedicationTimeSlot = (typeof MEDICATION_TIME_SLOTS)[number];

export const MEDICATION_LOG_STATUSES = ["taken", "skipped"] as const;

export type MedicationLogStatus = (typeof MEDICATION_LOG_STATUSES)[number];

export const CONSULTATION_TYPES = [
  "audio",
  "video",
  "written",
  "video_audio",
] as const;

export type ConsultationType = (typeof CONSULTATION_TYPES)[number];

export const CONSULTATION_STATUSES = [
  "draft_request",
  "pending_integration",
  "accepted",
  "preparing",
  "live",
  "completed",
  "cancelled",
] as const;

export type ConsultationStatus = (typeof CONSULTATION_STATUSES)[number];

export const NOTIFICATION_TYPES = [
  "in_app",
  "consultation_accepted",
  "reminder_10m",
  "reminder_5m",
  "call_started",
  "doctor_reply",
  "new_message",
  "appointment_change",
] as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export const CONSULTATION_ROOM_STATUSES = [
  "waiting",
  "ready",
  "live",
  "ended",
] as const;

export type ConsultationRoomStatus = (typeof CONSULTATION_ROOM_STATUSES)[number];

export const HEALTH_METRIC_TYPES = [
  "blood_pressure",
  "heart_rate",
  "blood_glucose",
  "weight",
  "height",
  "sleep_hours",
  "water_ml",
  "steps",
] as const;

export type HealthMetricType = (typeof HEALTH_METRIC_TYPES)[number];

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

export type MedicationRow = {
  id: string;
  user_id: string;
  name: string;
  icon_type: MedicationIconType;
  purpose: string;
  dosage: string;
  usage_instructions: string;
  schedule_slots: MedicationTimeSlot[];
  schedule_times: string[];
  start_date: string | null;
  end_date: string | null;
  prescribing_doctor: string;
  prescription_date: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type MedicationLogRow = {
  id: string;
  user_id: string;
  medication_id: string;
  log_date: string;
  time_slot: MedicationTimeSlot;
  status: MedicationLogStatus;
  taken_at: string | null;
  created_at: string;
  updated_at: string;
};

export type ConsultationRequestRow = {
  id: string;
  user_id: string;
  consultation_type: ConsultationType;
  preferred_time_window: string;
  subject: string;
  complaint_summary: string;
  attached_report_id: string | null;
  status: ConsultationStatus;
  assigned_doctor_name?: string;
  assigned_doctor_specialty?: string;
  scheduled_start_at?: string | null;
  doctor_ready_at?: string | null;
  call_started_at?: string | null;
  call_ended_at?: string | null;
  created_at: string;
  updated_at: string;
};

export type NotificationRow = {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  body: string;
  action_url: string | null;
  related_consultation_id: string | null;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
};

export type NotificationPreferenceRow = {
  id: string;
  user_id: string;
  in_app_enabled: boolean;
  browser_push_enabled: boolean;
  reminder_10m_enabled: boolean;
  reminder_5m_enabled: boolean;
  new_message_enabled: boolean;
  appointment_change_enabled: boolean;
  created_at: string;
  updated_at: string;
};

export type ConsultationRoomRow = {
  id: string;
  consultation_id: string;
  patient_user_id: string;
  room_code: string;
  join_token_hash: string;
  token_expires_at: string;
  room_status: ConsultationRoomStatus;
  recording_enabled: boolean;
  created_at: string;
  updated_at: string;
};

export type HealthMeasurementRow = {
  id: string;
  user_id: string;
  metric_type: HealthMetricType;
  value_primary: number;
  value_secondary: number | null;
  unit: string;
  measured_at: string;
  notes: string;
  created_at: string;
  updated_at: string;
};

export type MedicationReminderRow = {
  id: string;
  user_id: string;
  morning_time: string;
  noon_time: string;
  evening_time: string;
  night_time: string;
  browser_notifications_enabled: boolean;
  sound_enabled: boolean;
  high_contrast_alerts: boolean;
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
      medications: {
        Row: MedicationRow;
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          icon_type?: MedicationIconType;
          purpose?: string;
          dosage: string;
          usage_instructions?: string;
          schedule_slots?: MedicationTimeSlot[];
          schedule_times?: string[];
          start_date?: string | null;
          end_date?: string | null;
          prescribing_doctor?: string;
          prescription_date?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          icon_type?: MedicationIconType;
          purpose?: string;
          dosage?: string;
          usage_instructions?: string;
          schedule_slots?: MedicationTimeSlot[];
          schedule_times?: string[];
          start_date?: string | null;
          end_date?: string | null;
          prescribing_doctor?: string;
          prescription_date?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      medication_logs: {
        Row: MedicationLogRow;
        Insert: {
          id?: string;
          user_id: string;
          medication_id: string;
          log_date: string;
          time_slot: MedicationTimeSlot;
          status: MedicationLogStatus;
          taken_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          medication_id?: string;
          log_date?: string;
          time_slot?: MedicationTimeSlot;
          status?: MedicationLogStatus;
          taken_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      consultation_requests: {
        Row: ConsultationRequestRow;
        Insert: {
          id?: string;
          user_id: string;
          consultation_type: ConsultationType;
          preferred_time_window?: string;
          subject: string;
          complaint_summary: string;
          attached_report_id?: string | null;
          status?: ConsultationStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          consultation_type?: ConsultationType;
          preferred_time_window?: string;
          subject?: string;
          complaint_summary?: string;
          attached_report_id?: string | null;
          status?: ConsultationStatus;
          assigned_doctor_name?: string;
          assigned_doctor_specialty?: string;
          scheduled_start_at?: string | null;
          doctor_ready_at?: string | null;
          call_started_at?: string | null;
          call_ended_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      notifications: {
        Row: NotificationRow;
        Insert: {
          id?: string;
          user_id: string;
          type: NotificationType;
          title: string;
          body: string;
          action_url?: string | null;
          related_consultation_id?: string | null;
          is_read?: boolean;
          read_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          type?: NotificationType;
          title?: string;
          body?: string;
          action_url?: string | null;
          related_consultation_id?: string | null;
          is_read?: boolean;
          read_at?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      notification_preferences: {
        Row: NotificationPreferenceRow;
        Insert: {
          id?: string;
          user_id: string;
          in_app_enabled?: boolean;
          browser_push_enabled?: boolean;
          reminder_10m_enabled?: boolean;
          reminder_5m_enabled?: boolean;
          new_message_enabled?: boolean;
          appointment_change_enabled?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          in_app_enabled?: boolean;
          browser_push_enabled?: boolean;
          reminder_10m_enabled?: boolean;
          reminder_5m_enabled?: boolean;
          new_message_enabled?: boolean;
          appointment_change_enabled?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      consultation_rooms: {
        Row: ConsultationRoomRow;
        Insert: {
          id?: string;
          consultation_id: string;
          patient_user_id: string;
          room_code: string;
          join_token_hash: string;
          token_expires_at: string;
          room_status?: ConsultationRoomStatus;
          recording_enabled?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          consultation_id?: string;
          patient_user_id?: string;
          room_code?: string;
          join_token_hash?: string;
          token_expires_at?: string;
          room_status?: ConsultationRoomStatus;
          recording_enabled?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      health_measurements: {
        Row: HealthMeasurementRow;
        Insert: {
          id?: string;
          user_id: string;
          metric_type: HealthMetricType;
          value_primary: number;
          value_secondary?: number | null;
          unit: string;
          measured_at?: string;
          notes?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          metric_type?: HealthMetricType;
          value_primary?: number;
          value_secondary?: number | null;
          unit?: string;
          measured_at?: string;
          notes?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      medication_reminders: {
        Row: MedicationReminderRow;
        Insert: {
          id?: string;
          user_id: string;
          morning_time?: string;
          noon_time?: string;
          evening_time?: string;
          night_time?: string;
          browser_notifications_enabled?: boolean;
          sound_enabled?: boolean;
          high_contrast_alerts?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          morning_time?: string;
          noon_time?: string;
          evening_time?: string;
          night_time?: string;
          browser_notifications_enabled?: boolean;
          sound_enabled?: boolean;
          high_contrast_alerts?: boolean;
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
