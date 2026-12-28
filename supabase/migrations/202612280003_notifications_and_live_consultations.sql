-- ============================================================================
-- Şifayı Kaptım — Bildirim Merkezi & Canlı Doktor Görüşmesi Odası Şeması & RLS
-- ============================================================================
-- Tablolar:
--   1. public.notifications             : PHI içermeyen kullanıcı bildirimleri
--   2. public.notification_preferences  : Uygulama içi / push / hatırlatma ayarları
--   3. public.consultation_rooms        : Kısa ömürlü güvenli katılım odaları (kayıtsız)
--   4. public.consultation_requests     : Sesli / görüntülü / yazılı ve canlı durum genişletmesi
-- Güvenlik:
--   - Tüm tablolarda ENABLE + FORCE ROW LEVEL SECURITY aktif
--   - Anonim (anon) rolünün erişimi tamamen kapatılır
--   - Görüşmeler varsayılan olarak KAYDEDİLMEZ (recording_enabled = false)
--   - Bildirimlerde hassas sağlık bilgisi (PHI) saklanmaz
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. public.consultation_requests Genişletmesi (Mevcut kayıtları korur)
-- ----------------------------------------------------------------------------
ALTER TABLE public.consultation_requests
  DROP CONSTRAINT IF EXISTS consultation_requests_consultation_type_check;

ALTER TABLE public.consultation_requests
  ADD CONSTRAINT consultation_requests_consultation_type_check
  CHECK (consultation_type IN ('audio', 'video', 'written', 'video_audio'));

ALTER TABLE public.consultation_requests
  DROP CONSTRAINT IF EXISTS consultation_requests_status_check;

ALTER TABLE public.consultation_requests
  ADD CONSTRAINT consultation_requests_status_check
  CHECK (
    status IN (
      'draft_request',
      'pending_integration',
      'accepted',
      'preparing',
      'live',
      'completed',
      'cancelled'
    )
  );

ALTER TABLE public.consultation_requests
  ADD COLUMN IF NOT EXISTS assigned_doctor_name text NOT NULL DEFAULT '' CHECK (char_length(assigned_doctor_name) <= 120),
  ADD COLUMN IF NOT EXISTS assigned_doctor_specialty text NOT NULL DEFAULT '' CHECK (char_length(assigned_doctor_specialty) <= 120),
  ADD COLUMN IF NOT EXISTS scheduled_start_at timestamptz NULL,
  ADD COLUMN IF NOT EXISTS doctor_ready_at timestamptz NULL,
  ADD COLUMN IF NOT EXISTS call_started_at timestamptz NULL,
  ADD COLUMN IF NOT EXISTS call_ended_at timestamptz NULL;

-- ----------------------------------------------------------------------------
-- 2. public.notifications Tablosu (PHI içermez)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (
    type IN (
      'in_app',
      'consultation_accepted',
      'reminder_10m',
      'reminder_5m',
      'call_started',
      'doctor_reply',
      'new_message',
      'appointment_change'
    )
  ),
  title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 2 AND 140),
  body text NOT NULL CHECK (char_length(btrim(body)) BETWEEN 2 AND 400),
  action_url text NULL CHECK (
    action_url IS NULL OR (action_url LIKE '/%' AND action_url NOT LIKE '//%')
  ),
  related_consultation_id uuid NULL REFERENCES public.consultation_requests(id) ON DELETE SET NULL,
  is_read boolean NOT NULL DEFAULT false,
  read_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_unread_created
  ON public.notifications (user_id, is_read, created_at DESC);

-- ----------------------------------------------------------------------------
-- 3. public.notification_preferences Tablosu
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.notification_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  in_app_enabled boolean NOT NULL DEFAULT true,
  browser_push_enabled boolean NOT NULL DEFAULT false,
  reminder_10m_enabled boolean NOT NULL DEFAULT true,
  reminder_5m_enabled boolean NOT NULL DEFAULT true,
  new_message_enabled boolean NOT NULL DEFAULT true,
  appointment_change_enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

DROP TRIGGER IF EXISTS trg_notification_preferences_set_updated_at ON public.notification_preferences;
CREATE TRIGGER trg_notification_preferences_set_updated_at
  BEFORE UPDATE ON public.notification_preferences
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. public.consultation_rooms Tablosu (Güvenli Kısa Ömürlü Odalar)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.consultation_rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  consultation_id uuid NOT NULL UNIQUE REFERENCES public.consultation_requests(id) ON DELETE CASCADE,
  patient_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  room_code text NOT NULL UNIQUE CHECK (char_length(room_code) >= 32),
  join_token_hash text NOT NULL CHECK (char_length(join_token_hash) >= 64),
  token_expires_at timestamptz NOT NULL,
  room_status text NOT NULL DEFAULT 'waiting' CHECK (
    room_status IN ('waiting', 'ready', 'live', 'ended')
  ),
  recording_enabled boolean NOT NULL DEFAULT false CHECK (recording_enabled = false),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_consultation_rooms_patient
  ON public.consultation_rooms (patient_user_id, created_at DESC);

DROP TRIGGER IF EXISTS trg_consultation_rooms_set_updated_at ON public.consultation_rooms;
CREATE TRIGGER trg_consultation_rooms_set_updated_at
  BEFORE UPDATE ON public.consultation_rooms
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 5. Row Level Security (RLS) ve En Az Ayrıcalık Politikaları
-- ----------------------------------------------------------------------------
REVOKE ALL ON public.notifications FROM anon;
REVOKE ALL ON public.notification_preferences FROM anon;
REVOKE ALL ON public.consultation_rooms FROM anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.notifications TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.notification_preferences TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.consultation_rooms TO authenticated;

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications FORCE ROW LEVEL SECURITY;

ALTER TABLE public.notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_preferences FORCE ROW LEVEL SECURITY;

ALTER TABLE public.consultation_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consultation_rooms FORCE ROW LEVEL SECURITY;

-- notifications politikaları
DROP POLICY IF EXISTS "notifications_select_own" ON public.notifications;
CREATE POLICY "notifications_select_own"
  ON public.notifications
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "notifications_insert_own" ON public.notifications;
CREATE POLICY "notifications_insert_own"
  ON public.notifications
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND (
      related_consultation_id IS NULL
      OR EXISTS (
        SELECT 1
        FROM public.consultation_requests c
        WHERE c.id = related_consultation_id
          AND c.user_id = (SELECT auth.uid())
      )
    )
  );

DROP POLICY IF EXISTS "notifications_update_own" ON public.notifications;
CREATE POLICY "notifications_update_own"
  ON public.notifications
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND (
      related_consultation_id IS NULL
      OR EXISTS (
        SELECT 1
        FROM public.consultation_requests c
        WHERE c.id = related_consultation_id
          AND c.user_id = (SELECT auth.uid())
      )
    )
  );

DROP POLICY IF EXISTS "notifications_delete_own" ON public.notifications;
CREATE POLICY "notifications_delete_own"
  ON public.notifications
  FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- notification_preferences politikaları
DROP POLICY IF EXISTS "notification_preferences_select_own" ON public.notification_preferences;
CREATE POLICY "notification_preferences_select_own"
  ON public.notification_preferences
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "notification_preferences_insert_own" ON public.notification_preferences;
CREATE POLICY "notification_preferences_insert_own"
  ON public.notification_preferences
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "notification_preferences_update_own" ON public.notification_preferences;
CREATE POLICY "notification_preferences_update_own"
  ON public.notification_preferences
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "notification_preferences_delete_own" ON public.notification_preferences;
CREATE POLICY "notification_preferences_delete_own"
  ON public.notification_preferences
  FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- consultation_rooms politikaları (yalnızca yetkili katılımcı erişebilir)
DROP POLICY IF EXISTS "consultation_rooms_select_own" ON public.consultation_rooms;
CREATE POLICY "consultation_rooms_select_own"
  ON public.consultation_rooms
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = patient_user_id);

DROP POLICY IF EXISTS "consultation_rooms_insert_own" ON public.consultation_rooms;
CREATE POLICY "consultation_rooms_insert_own"
  ON public.consultation_rooms
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = patient_user_id
    AND EXISTS (
      SELECT 1
      FROM public.consultation_requests c
      WHERE c.id = consultation_id
        AND c.user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS "consultation_rooms_update_own" ON public.consultation_rooms;
CREATE POLICY "consultation_rooms_update_own"
  ON public.consultation_rooms
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = patient_user_id)
  WITH CHECK (
    (SELECT auth.uid()) = patient_user_id
    AND EXISTS (
      SELECT 1
      FROM public.consultation_requests c
      WHERE c.id = consultation_id
        AND c.user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS "consultation_rooms_delete_own" ON public.consultation_rooms;
CREATE POLICY "consultation_rooms_delete_own"
  ON public.consultation_rooms
  FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = patient_user_id);
