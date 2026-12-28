-- ============================================================================
-- Şifayı Kaptım — İlaç Takibi ve Online Görüşme Talebi Tabloları & RLS
-- ============================================================================
-- Ön Koşul:
--   - public.health_reports tablosu (Faz 9: 202612210002_phase9_health_reports.sql)
--     mevcut olmalıdır (consultation_requests.attached_report_id FK bağlantısı için).
-- Tablolar:
--   1. public.medications            : Kullanıcının doktor/reçete kaynaklı ilaçları
--   2. public.medication_logs        : Günlük sabah/öğle/akşam/gece alındı kayıtları
--   3. public.consultation_requests  : Online doktor görüşmesi ön talep kayıtları
-- Güvenlik:
--   - Tüm tablolarda ENABLE + FORCE ROW LEVEL SECURITY aktif
--   - Anonim (anon) rolünün erişimi tamamen kapatılır
--   - Her kullanıcı yalnızca kendi kayıtlarına ((SELECT auth.uid()) = user_id)
--     SELECT, INSERT, UPDATE ve DELETE erişimine sahiptir.
--   - Çapraz tablo sahiplik kontrolü: medication_logs yalnızca kullanıcının kendi
--     ilacına; consultation_requests.attached_report_id yalnızca kullanıcının
--     kendi sağlık raporuna bağlanabilir.
--   - İlaç doz ve talimatları yalnızca kullanıcının doktor/reçete beyanına dayanır.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = timezone('utc', now());
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 1. public.medications Tablosu
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.medications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 2 AND 120),
  icon_type text NOT NULL DEFAULT 'tablet' CHECK (
    icon_type IN ('tablet', 'capsule', 'syrup', 'drops', 'injection', 'inhaler', 'ointment', 'other')
  ),
  purpose text NOT NULL DEFAULT '' CHECK (char_length(purpose) <= 240),
  dosage text NOT NULL CHECK (char_length(btrim(dosage)) BETWEEN 1 AND 120),
  usage_instructions text NOT NULL DEFAULT '' CHECK (char_length(usage_instructions) <= 1000),
  schedule_slots text[] NOT NULL DEFAULT '{}' CHECK (
    cardinality(schedule_slots) <= 4 AND
    schedule_slots <@ ARRAY['morning', 'noon', 'evening', 'night']::text[]
  ),
  schedule_times text[] NOT NULL DEFAULT '{}' CHECK (cardinality(schedule_times) <= 8),
  start_date date NULL,
  end_date date NULL,
  prescribing_doctor text NOT NULL DEFAULT '' CHECK (char_length(prescribing_doctor) <= 120),
  prescription_date date NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT medications_valid_date_range CHECK (
    start_date IS NULL OR end_date IS NULL OR end_date >= start_date
  )
);

CREATE INDEX IF NOT EXISTS idx_medications_user_active
  ON public.medications (user_id, is_active, created_at DESC);

DROP TRIGGER IF EXISTS trg_medications_set_updated_at ON public.medications;
CREATE TRIGGER trg_medications_set_updated_at
  BEFORE UPDATE ON public.medications
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 2. public.medication_logs Tablosu
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.medication_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  medication_id uuid NOT NULL REFERENCES public.medications(id) ON DELETE CASCADE,
  log_date date NOT NULL,
  time_slot text NOT NULL CHECK (time_slot IN ('morning', 'noon', 'evening', 'night')),
  status text NOT NULL CHECK (status IN ('taken', 'skipped')),
  taken_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT medication_logs_unique_slot UNIQUE (user_id, medication_id, log_date, time_slot)
);

CREATE INDEX IF NOT EXISTS idx_medication_logs_user_date
  ON public.medication_logs (user_id, log_date DESC);

CREATE INDEX IF NOT EXISTS idx_medication_logs_medication_id
  ON public.medication_logs (medication_id, log_date DESC);

DROP TRIGGER IF EXISTS trg_medication_logs_set_updated_at ON public.medication_logs;
CREATE TRIGGER trg_medication_logs_set_updated_at
  BEFORE UPDATE ON public.medication_logs
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. public.consultation_requests Tablosu
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.consultation_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  consultation_type text NOT NULL CHECK (
    consultation_type IN ('audio', 'video', 'written', 'video_audio')
  ),
  preferred_time_window text NOT NULL DEFAULT '' CHECK (char_length(preferred_time_window) <= 120),
  subject text NOT NULL CHECK (char_length(btrim(subject)) BETWEEN 2 AND 140),
  complaint_summary text NOT NULL CHECK (char_length(btrim(complaint_summary)) BETWEEN 5 AND 2000),
  attached_report_id uuid NULL REFERENCES public.health_reports(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'draft_request' CHECK (
    status IN ('draft_request', 'pending_integration', 'cancelled')
  ),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_consultation_requests_user_created
  ON public.consultation_requests (user_id, created_at DESC);

DROP TRIGGER IF EXISTS trg_consultation_requests_set_updated_at ON public.consultation_requests;
CREATE TRIGGER trg_consultation_requests_set_updated_at
  BEFORE UPDATE ON public.consultation_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. Row Level Security (RLS) ve En Az Ayrıcalık Politikaları
-- ----------------------------------------------------------------------------
REVOKE ALL ON public.medications FROM anon;
REVOKE ALL ON public.medication_logs FROM anon;
REVOKE ALL ON public.consultation_requests FROM anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.medications TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.medication_logs TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.consultation_requests TO authenticated;

ALTER TABLE public.medications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medications FORCE ROW LEVEL SECURITY;

ALTER TABLE public.medication_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medication_logs FORCE ROW LEVEL SECURITY;

ALTER TABLE public.consultation_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consultation_requests FORCE ROW LEVEL SECURITY;

-- medications politikaları
DROP POLICY IF EXISTS "medications_select_own" ON public.medications;
CREATE POLICY "medications_select_own"
  ON public.medications
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "medications_insert_own" ON public.medications;
CREATE POLICY "medications_insert_own"
  ON public.medications
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "medications_update_own" ON public.medications;
CREATE POLICY "medications_update_own"
  ON public.medications
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "medications_delete_own" ON public.medications;
CREATE POLICY "medications_delete_own"
  ON public.medications
  FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- medication_logs politikaları
DROP POLICY IF EXISTS "medication_logs_select_own" ON public.medication_logs;
CREATE POLICY "medication_logs_select_own"
  ON public.medication_logs
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "medication_logs_insert_own" ON public.medication_logs;
CREATE POLICY "medication_logs_insert_own"
  ON public.medication_logs
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1
      FROM public.medications m
      WHERE m.id = medication_id
        AND m.user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS "medication_logs_update_own" ON public.medication_logs;
CREATE POLICY "medication_logs_update_own"
  ON public.medication_logs
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1
      FROM public.medications m
      WHERE m.id = medication_id
        AND m.user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS "medication_logs_delete_own" ON public.medication_logs;
CREATE POLICY "medication_logs_delete_own"
  ON public.medication_logs
  FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- consultation_requests politikaları
DROP POLICY IF EXISTS "consultation_requests_select_own" ON public.consultation_requests;
CREATE POLICY "consultation_requests_select_own"
  ON public.consultation_requests
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "consultation_requests_insert_own" ON public.consultation_requests;
CREATE POLICY "consultation_requests_insert_own"
  ON public.consultation_requests
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND (
      attached_report_id IS NULL
      OR EXISTS (
        SELECT 1
        FROM public.health_reports r
        WHERE r.id = attached_report_id
          AND r.user_id = (SELECT auth.uid())
      )
    )
  );

DROP POLICY IF EXISTS "consultation_requests_update_own" ON public.consultation_requests;
CREATE POLICY "consultation_requests_update_own"
  ON public.consultation_requests
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND (
      attached_report_id IS NULL
      OR EXISTS (
        SELECT 1
        FROM public.health_reports r
        WHERE r.id = attached_report_id
          AND r.user_id = (SELECT auth.uid())
      )
    )
  );

DROP POLICY IF EXISTS "consultation_requests_delete_own" ON public.consultation_requests;
CREATE POLICY "consultation_requests_delete_own"
  ON public.consultation_requests
  FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);
