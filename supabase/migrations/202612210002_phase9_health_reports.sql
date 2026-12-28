-- ============================================================================
-- AI Health Assistant — Faz 9 Sağlık Raporlama Tablosu ve RLS Politikaları
-- ============================================================================
-- Tablo:
--   public.health_reports : Hekim görüşmesine hazırlık amaçlı kullanıcı beyanlı
--                           şikâyet raporları (PHI - teşhis belgesi değildir)
-- Güvenlik:
--   - ENABLE + FORCE ROW LEVEL SECURITY aktif
--   - anon rolünün tüm erişimi kapalı
--   - SELECT, INSERT, UPDATE, DELETE politikaları ayrı ayrı tanımlı
--   - INSERT ve UPDATE politikaları, conversation_id verilmişse ilgili sohbet
--     oturumunun da oturum sahibi kullanıcıya ait olduğunu doğrular
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.health_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  conversation_id uuid NULL REFERENCES public.chat_sessions(id) ON DELETE SET NULL,
  title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 2 AND 140),
  summary text NOT NULL CHECK (char_length(btrim(summary)) BETWEEN 5 AND 2000),
  symptoms text[] NOT NULL DEFAULT '{}' CHECK (cardinality(symptoms) <= 30),
  symptom_duration text NOT NULL DEFAULT '' CHECK (char_length(symptom_duration) <= 200),
  severity text NOT NULL DEFAULT 'unspecified' CHECK (
    severity IN ('mild', 'moderate', 'severe', 'unspecified')
  ),
  medical_history text NOT NULL DEFAULT '' CHECK (char_length(medical_history) <= 1500),
  medications text[] NOT NULL DEFAULT '{}' CHECK (cardinality(medications) <= 30),
  additional_notes text NOT NULL DEFAULT '' CHECK (char_length(additional_notes) <= 1500),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_health_reports_user_created
  ON public.health_reports (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_health_reports_conversation_id
  ON public.health_reports (conversation_id)
  WHERE conversation_id IS NOT NULL;

DROP TRIGGER IF EXISTS trg_health_reports_set_updated_at ON public.health_reports;
CREATE TRIGGER trg_health_reports_set_updated_at
  BEFORE UPDATE ON public.health_reports
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Row Level Security (RLS) ve En Az Ayrıcalık Politikaları
-- ----------------------------------------------------------------------------
REVOKE ALL ON public.health_reports FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.health_reports TO authenticated;

ALTER TABLE public.health_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.health_reports FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "health_reports_select_own" ON public.health_reports;
CREATE POLICY "health_reports_select_own"
  ON public.health_reports
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "health_reports_insert_own" ON public.health_reports;
CREATE POLICY "health_reports_insert_own"
  ON public.health_reports
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND (
      conversation_id IS NULL
      OR EXISTS (
        SELECT 1
        FROM public.chat_sessions s
        WHERE s.id = conversation_id
          AND s.user_id = (SELECT auth.uid())
      )
    )
  );

DROP POLICY IF EXISTS "health_reports_update_own" ON public.health_reports;
CREATE POLICY "health_reports_update_own"
  ON public.health_reports
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND (
      conversation_id IS NULL
      OR EXISTS (
        SELECT 1
        FROM public.chat_sessions s
        WHERE s.id = conversation_id
          AND s.user_id = (SELECT auth.uid())
      )
    )
  );

DROP POLICY IF EXISTS "health_reports_delete_own" ON public.health_reports;
CREATE POLICY "health_reports_delete_own"
  ON public.health_reports
  FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);
