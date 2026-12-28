-- ============================================================================
-- AI Health Assistant — Faz 3 Veritabanı Şeması ve Row Level Security (RLS)
-- ============================================================================
-- Tablolar:
--   1. public.profiles         : Kullanıcı temel profil ve KVKK onay bilgileri
--   2. public.health_profiles  : Hassas sağlık profili bilgileri (PHI)
-- Güvenlik:
--   - Tüm tablolarda ENABLE + FORCE ROW LEVEL SECURITY aktif
--   - Anonim (anon) rolünün tablo erişimi tamamen kapatılır
--   - Her kullanıcı yalnızca kendi kaydını ((SELECT auth.uid()) = id / user_id)
--     okuyabilir, ekleyebilir, güncelleyebilir ve silebilir.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Ortak updated_at Tetikleyici Fonksiyonu
-- ----------------------------------------------------------------------------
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
-- 2. public.profiles Tablosu
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '' CHECK (char_length(full_name) <= 120),
  kvkk_consent_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

DROP TRIGGER IF EXISTS trg_profiles_set_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_set_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- Yeni kullanıcı kaydında otomatik profil oluşturma tetikleyicisi
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_full_name text;
  v_kvkk_consent boolean;
BEGIN
  v_full_name := left(
    btrim(coalesce(NEW.raw_user_meta_data ->> 'full_name', '')),
    120
  );
  v_kvkk_consent := coalesce(
    (NEW.raw_user_meta_data ->> 'kvkk_consent')::boolean,
    false
  );

  INSERT INTO public.profiles (id, full_name, kvkk_consent_at)
  VALUES (
    NEW.id,
    v_full_name,
    CASE WHEN v_kvkk_consent THEN timezone('utc', now()) ELSE NULL END
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 3. public.health_profiles Tablosu (PHI)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.health_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  age_range text NULL CHECK (
    age_range IS NULL OR age_range IN (
      '18-24', '25-34', '35-44', '45-54', '55-64', '65+'
    )
  ),
  biological_sex text NULL CHECK (
    biological_sex IS NULL OR biological_sex IN (
      'female', 'male', 'other', 'prefer_not_to_say'
    )
  ),
  blood_type text NULL CHECK (
    blood_type IS NULL OR blood_type IN (
      'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', '0+', '0-', 'unknown'
    )
  ),
  allergies text[] NOT NULL DEFAULT '{}' CHECK (cardinality(allergies) <= 30),
  chronic_conditions text[] NOT NULL DEFAULT '{}' CHECK (cardinality(chronic_conditions) <= 30),
  medications text[] NOT NULL DEFAULT '{}' CHECK (cardinality(medications) <= 30),
  emergency_note text NOT NULL DEFAULT '' CHECK (char_length(emergency_note) <= 500),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_health_profiles_user_id
  ON public.health_profiles (user_id);

DROP TRIGGER IF EXISTS trg_health_profiles_set_updated_at ON public.health_profiles;
CREATE TRIGGER trg_health_profiles_set_updated_at
  BEFORE UPDATE ON public.health_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. Row Level Security (RLS) ve En Az Ayrıcalık Politikaları
-- ----------------------------------------------------------------------------
REVOKE ALL ON public.profiles FROM anon;
REVOKE ALL ON public.health_profiles FROM anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.health_profiles TO authenticated;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles FORCE ROW LEVEL SECURITY;

ALTER TABLE public.health_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.health_profiles FORCE ROW LEVEL SECURITY;

-- profiles politikaları
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = id);

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own"
  ON public.profiles
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = id);

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = id)
  WITH CHECK ((SELECT auth.uid()) = id);

DROP POLICY IF EXISTS "profiles_delete_own" ON public.profiles;
CREATE POLICY "profiles_delete_own"
  ON public.profiles
  FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = id);

-- health_profiles politikaları
DROP POLICY IF EXISTS "health_profiles_select_own" ON public.health_profiles;
CREATE POLICY "health_profiles_select_own"
  ON public.health_profiles
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "health_profiles_insert_own" ON public.health_profiles;
CREATE POLICY "health_profiles_insert_own"
  ON public.health_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "health_profiles_update_own" ON public.health_profiles;
CREATE POLICY "health_profiles_update_own"
  ON public.health_profiles
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "health_profiles_delete_own" ON public.health_profiles;
CREATE POLICY "health_profiles_delete_own"
  ON public.health_profiles
  FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);
