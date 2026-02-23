-- ============================================================
-- Migration: Initial Schema for AI/ML Team Progress Tracker
-- ============================================================

-- 1. PROFILES (extends auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role        TEXT NOT NULL DEFAULT 'team_member'
                CHECK (role IN ('admin', 'staff', 'team_leader', 'team_member')),
  rollno      TEXT,
  name        TEXT,
  email       TEXT,
  dob         TEXT,
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- Trigger: auto-create profile on new auth user
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, role, name, rollno, dob, email)
  VALUES (
    NEW.id,
    'team_member',
    NEW.raw_user_meta_data->>'name',
    NEW.raw_user_meta_data->>'rollno',
    NEW.raw_user_meta_data->>'dob',
    NEW.email
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 2. TEAM MEMBERSHIPS
CREATE TABLE IF NOT EXISTS public.team_memberships (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id   UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  leader_id   UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status      TEXT NOT NULL DEFAULT 'pending'
                CHECK (status IN ('pending', 'active', 'removed')),
  created_at  TIMESTAMPTZ DEFAULT now(),
  UNIQUE (member_id)  -- one member can only be in one team
);

-- 3. PROGRESS ENTRIES
CREATE TABLE IF NOT EXISTS public.progress_entries (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title        TEXT NOT NULL,
  description  TEXT,
  status       TEXT NOT NULL DEFAULT 'pending'
                 CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_by  UUID REFERENCES public.profiles(id),
  created_at   TIMESTAMPTZ DEFAULT now(),
  updated_at   TIMESTAMPTZ DEFAULT now()
);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_progress_updated_at ON public.progress_entries;
CREATE TRIGGER set_progress_updated_at
  BEFORE UPDATE ON public.progress_entries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 4. SUGGESTIONS
CREATE TABLE IF NOT EXISTS public.suggestions (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  staff_id     UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  target_type  TEXT NOT NULL CHECK (target_type IN ('member', 'leader')),
  target_id    UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content      TEXT NOT NULL,
  created_at   TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.progress_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suggestions ENABLE ROW LEVEL SECURITY;

-- Helper: get current user's role
CREATE OR REPLACE FUNCTION public.my_role()
RETURNS TEXT AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid()
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- PROFILES policies
CREATE POLICY "profiles_select_all_authenticated"
  ON public.profiles FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "profiles_update_admin"
  ON public.profiles FOR UPDATE
  USING (public.my_role() = 'admin');

-- TEAM MEMBERSHIPS policies
CREATE POLICY "memberships_select_auth"
  ON public.team_memberships FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "memberships_insert_member"
  ON public.team_memberships FOR INSERT
  WITH CHECK (member_id = auth.uid() AND public.my_role() = 'team_member');

CREATE POLICY "memberships_update_leader_or_admin"
  ON public.team_memberships FOR UPDATE
  USING (
    leader_id = auth.uid()
    OR public.my_role() IN ('admin', 'staff')
  );

-- PROGRESS ENTRIES policies
CREATE POLICY "progress_select_auth"
  ON public.progress_entries FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "progress_insert_own"
  ON public.progress_entries FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "progress_update_leader_or_admin"
  ON public.progress_entries FOR UPDATE
  USING (
    -- Leader can update entries of their own team members
    EXISTS (
      SELECT 1 FROM public.team_memberships tm
      WHERE tm.leader_id = auth.uid()
        AND tm.member_id = progress_entries.user_id
        AND tm.status = 'active'
    )
    -- Or the user updates their own entry (status only allowed for owner)
    OR user_id = auth.uid()
    OR public.my_role() IN ('admin')
  );

-- SUGGESTIONS policies
CREATE POLICY "suggestions_select_auth"
  ON public.suggestions FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "suggestions_insert_staff"
  ON public.suggestions FOR INSERT
  WITH CHECK (staff_id = auth.uid() AND public.my_role() IN ('staff', 'admin'));

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_memberships_member ON public.team_memberships(member_id);
CREATE INDEX IF NOT EXISTS idx_memberships_leader ON public.team_memberships(leader_id);
CREATE INDEX IF NOT EXISTS idx_progress_user ON public.progress_entries(user_id);
CREATE INDEX IF NOT EXISTS idx_progress_status ON public.progress_entries(status);
CREATE INDEX IF NOT EXISTS idx_suggestions_target ON public.suggestions(target_id);
