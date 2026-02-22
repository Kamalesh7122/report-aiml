export type UserRole = 'staff' | 'team_leader' | 'team_member';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Team {
  id: string;
  name: string;
  description: string | null;
  leader_id: string | null;
  created_at: string;
  updated_at: string;
  // joined
  leader?: Profile;
  member_count?: number;
}

export interface TeamMember {
  id: string;
  team_id: string;
  user_id: string;
  joined_at: string;
  // joined
  profile?: Profile;
  team?: Team;
}

export interface DailyReport {
  id: string;
  user_id: string;
  team_id: string;
  report_date: string; // ISO date string YYYY-MM-DD
  what_studied: string;
  project_done: string;
  notes: string;
  created_at: string;
  updated_at: string;
  // joined
  profile?: Profile;
  team?: Team;
}

export interface ReportWithProfile extends DailyReport {
  profile: Profile;
  team: Team;
}

// Form types
export interface ReportFormValues {
  report_date: string;
  what_studied: string;
  project_done: string;
  notes?: string;
}

export interface SignupFormValues {
  full_name: string;
  email: string;
  password: string;
  confirm_password: string;
}

export interface LoginFormValues {
  email: string;
  password: string;
}
