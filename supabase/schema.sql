-- ============================================================
-- AIML Daily Progress Report — Supabase Schema
-- Run this in the Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------
-- ENUM: user roles
-- ------------------------------------------------------------
CREATE TYPE user_role AS ENUM ('staff', 'team_leader', 'team_member');

-- ------------------------------------------------------------
-- TABLE: profiles (extends auth.users)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name   TEXT NOT NULL DEFAULT '',
  email       TEXT NOT NULL DEFAULT '',
  role        user_role NOT NULL DEFAULT 'team_member',
  avatar_url  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------
-- TABLE: teams
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS teams (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT NOT NULL UNIQUE,
  description TEXT,
  leader_id   UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------
-- TABLE: team_members
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS team_members (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id    UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  user_id    UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  joined_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(team_id, user_id)
);

-- ------------------------------------------------------------
-- TABLE: daily_reports
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS daily_reports (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  team_id       UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  report_date   DATE NOT NULL,
  what_studied  TEXT NOT NULL DEFAULT '',
  project_done  TEXT NOT NULL DEFAULT '',
  notes         TEXT DEFAULT '',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, report_date)
);

-- ------------------------------------------------------------
-- FUNCTION: auto-update updated_at timestamp
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at    BEFORE UPDATE ON profiles    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_teams_updated_at       BEFORE UPDATE ON teams       FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_daily_reports_updated_at BEFORE UPDATE ON daily_reports FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ------------------------------------------------------------
-- FUNCTION: auto-create profile on user signup
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, full_name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.email, ''),
    COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'team_member')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ------------------------------------------------------------
-- ROW LEVEL SECURITY
-- ------------------------------------------------------------
ALTER TABLE profiles    ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams       ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_reports ENABLE ROW LEVEL SECURITY;

-- PROFILES policies
CREATE POLICY "profiles: own read" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "profiles: staff reads all" ON profiles
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'staff')
  );

CREATE POLICY "profiles: leader reads own team members" ON profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM team_members tm
      JOIN teams t ON t.id = tm.team_id
      WHERE tm.user_id = profiles.id AND t.leader_id = auth.uid()
    )
  );

CREATE POLICY "profiles: own update" ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "profiles: staff update role" ON profiles
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'staff')
  );

-- TEAMS policies
CREATE POLICY "teams: staff sees all" ON teams
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'staff')
  );

CREATE POLICY "teams: leader sees own" ON teams
  FOR SELECT USING (leader_id = auth.uid());

CREATE POLICY "teams: member sees own team" ON teams
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM team_members WHERE team_id = teams.id AND user_id = auth.uid()
    )
  );

CREATE POLICY "teams: leader updates own" ON teams
  FOR UPDATE USING (leader_id = auth.uid());

CREATE POLICY "teams: leader inserts" ON teams
  FOR INSERT WITH CHECK (leader_id = auth.uid());

-- TEAM_MEMBERS policies
CREATE POLICY "team_members: staff all" ON team_members
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'staff')
  );

CREATE POLICY "team_members: leader manages own team" ON team_members
  FOR ALL USING (
    EXISTS (SELECT 1 FROM teams WHERE id = team_members.team_id AND leader_id = auth.uid())
  );

CREATE POLICY "team_members: member sees own" ON team_members
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "team_members: member sees teammates" ON team_members
  FOR SELECT USING (
    team_id IN (SELECT team_id FROM team_members WHERE user_id = auth.uid())
  );

-- DAILY_REPORTS policies
CREATE POLICY "reports: staff sees all" ON daily_reports
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'staff')
  );

CREATE POLICY "reports: leader sees/edits own team" ON daily_reports
  FOR ALL USING (
    EXISTS (SELECT 1 FROM teams WHERE id = daily_reports.team_id AND leader_id = auth.uid())
  );

CREATE POLICY "reports: member manages own" ON daily_reports
  FOR ALL USING (user_id = auth.uid());

CREATE POLICY "reports: member sees team" ON daily_reports
  FOR SELECT USING (
    team_id IN (SELECT team_id FROM team_members WHERE user_id = auth.uid())
  );

-- ------------------------------------------------------------
-- INDEXES
-- ------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_daily_reports_user_date ON daily_reports(user_id, report_date DESC);
CREATE INDEX IF NOT EXISTS idx_daily_reports_team_date ON daily_reports(team_id, report_date DESC);
CREATE INDEX IF NOT EXISTS idx_team_members_team ON team_members(team_id);
CREATE INDEX IF NOT EXISTS idx_team_members_user ON team_members(user_id);
