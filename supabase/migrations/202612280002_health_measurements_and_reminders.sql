-- ============================================================================
-- Şifayı Kaptım — Sağlık Ölçümleri & İlaç Hatırlatma Ayarları & RLS
-- ============================================================================
-- Not:
--   - public.medications ve public.medication_logs tabloları önceki
--     202612280001_medications_and_consultations.sql migration dosyasında
--     tanımlandığı için burada tekrar oluşturulmaz (çakışma yok).
--   - Teslimat Takibi yalnızca istemci tarafı DEMO simülasyonu olduğundan
--     veritabanına sahte sipariş/kurye tablosu eklenmemiştir.
-- Yeni Tablolar:
--   1. public.health_measurements  : Kullanıcının kendi girdiği 8 sağlık ölçümü
--   2. public.medication_reminders : Kullanıcının erişilebilir hatırlatma ayarları
-- Güvenlik:
--   - ENABLE + FORCE ROW LEVEL SECURITY aktif
--   - Anonim (anon) rolünün erişimi tamamen kapatılır
--   - Her kullanıcı yalnızca kendi verisine ((SELECT auth.uid()) = user_id) erişir
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. public.health_measurements Tablosu (PHI)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.health_measurements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  metric_type text NOT NULL CHECK (
    metric_type IN (
      'blood_pressure',
      'heart_rate',
      'blood_glucose',
      'weight',
      'height',
      'sleep_hours',
      'water_ml',
      'steps'
    )
  ),
  value_primary numeric(8, 2) NOT NULL CHECK (value_primary >= 0 AND value_primary <= 100000),
  value_secondary numeric(8, 2) NULL CHECK (
    value_secondary IS NULL OR (value_secondary >= 0 AND value_secondary <= 300)
  ),
  unit text NOT NULL CHECK (char_length(btrim(unit)) BETWEEN 1 AND 24),
  measured_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  notes text NOT NULL DEFAULT '' CHECK (char_length(notes) <= 300),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT health_measurements_bp_secondary CHECK (
    metric_type <> 'blood_pressure' OR value_secondary IS NOT NULL
  )
);

CREATE INDEX IF NOT EXISTS idx_health_measurements_user_metric_time
  ON public.health_measurements (user_id, metric_type, measured_at DESC);

DROP TRIGGER IF EXISTS trg_health_measurements_set_updated_at ON public.health_measurements;
CREATE TRIGGER trg_health_measurements_set_updated_at
  BEFORE UPDATE ON public.health_measurements
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 2. public.medication_reminders Tablosu
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.medication_reminders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  morning_time text NOT NULL DEFAULT '08:30' CHECK (morning_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  noon_time text NOT NULL DEFAULT '13:00' CHECK (noon_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  evening_time text NOT NULL DEFAULT '19:30' CHECK (evening_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  night_time text NOT NULL DEFAULT '22:30' CHECK (night_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  browser_notifications_enabled boolean NOT NULL DEFAULT false,
  sound_enabled boolean NOT NULL DEFAULT true,
  high_contrast_alerts boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_medication_reminders_user
  ON public.medication_reminders (user_id);

DROP TRIGGER IF EXISTS trg_medication_reminders_set_updated_at ON public.medication_reminders;
CREATE TRIGGER trg_medication_reminders_set_updated_at
  BEFORE UPDATE ON public.medication_reminders
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. Row Level Security (RLS) ve En Az Ayrıcalık Politikaları
-- ----------------------------------------------------------------------------
REVOKE ALL ON public.health_measurements FROM anon;
REVOKE ALL ON public.medication_reminders FROM anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.health_measurements TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.medication_reminders TO authenticated;

ALTER TABLE public.health_measurements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.health_measurements FORCE ROW LEVEL SECURITY;

ALTER TABLE public.medication_reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medication_reminders FORCE ROW LEVEL SECURITY;

-- health_measurements politikaları
DROP POLICY IF EXISTS "health_measurements_select_own" ON public.health_measurements;
CREATE POLICY "health_measurements_select_own"
  ON public.health_measurements
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "health_measurements_insert_own" ON public.health_measurements;
CREATE POLICY "health_measurements_insert_own"
  ON public.health_measurements
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "health_measurements_update_own" ON public.health_measurements;
CREATE POLICY "health_measurements_update_own"
  ON public.health_measurements
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "health_measurements_delete_own" ON public.health_measurements;
CREATE POLICY "health_measurements_delete_own"
  ON public.health_measurements
  FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- medication_reminders politikaları
DROP POLICY IF EXISTS "medication_reminders_select_own" ON public.medication_reminders;
CREATE POLICY "medication_reminders_select_own"
  ON public.medication_reminders
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "medication_reminders_insert_own" ON public.medication_reminders;
CREATE POLICY "medication_reminders_insert_own"
  ON public.medication_reminders
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "medication_reminders_update_own" ON public.medication_reminders;
CREATE POLICY "medication_reminders_update_own"
  ON public.medication_reminders
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "medication_reminders_delete_own" ON public.medication_reminders;
CREATE POLICY "medication_reminders_delete_own"
  ON public.medication_reminders
  FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);
