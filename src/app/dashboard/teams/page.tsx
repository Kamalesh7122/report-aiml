import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Shield, Users, FileText } from 'lucide-react';
import type { Profile, Team } from '@/types/database';
import CreateTeamForm from '@/components/team/CreateTeamForm';

export default async function AllTeamsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/auth/login');

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single() as { data: Profile | null };
  if (!profile || profile.role !== 'staff') redirect('/dashboard');

  // Get all teams with leader + member count + report count
  const { data: teams } = await supabase
    .from('teams')
    .select('*, leader:profiles!teams_leader_id_fkey(full_name, email)')
    .order('name', { ascending: true }) as { data: (Team & { leader: { full_name: string; email: string } | null; member_count?: number; report_count?: number })[] | null };

  const allTeams = teams ?? [];

  // Get member counts per team
  const { data: memberCounts } = await supabase
    .from('team_members')
    .select('team_id');

  const { data: reportCounts } = await supabase
    .from('daily_reports')
    .select('team_id');

  const memberMap: Record<string, number> = {};
  const reportMap: Record<string, number> = {};
  (memberCounts ?? []).forEach((m: { team_id: string }) => { memberMap[m.team_id] = (memberMap[m.team_id] ?? 0) + 1; });
  (reportCounts ?? []).forEach((r: { team_id: string }) => { reportMap[r.team_id] = (reportMap[r.team_id] ?? 0) + 1; });

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-aiml-text flex items-center gap-2">
            <Shield className="w-6 h-6 text-aiml-blue" /> All Teams
          </h1>
          <p className="text-sm text-aiml-muted mt-1">{allTeams.length} team{allTeams.length !== 1 ? 's' : ''} in the department</p>
        </div>
        <CreateTeamForm />
      </div>

      {allTeams.length === 0 ? (
        <div className="glass-card p-10 text-center">
          <Shield className="w-10 h-10 text-aiml-muted mx-auto mb-3 opacity-40" />
          <p className="text-aiml-muted">No teams created yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {allTeams.map((team) => (
            <div key={team.id} className="glass-card-hover p-5 space-y-4">
              <div>
                <h3 className="font-semibold text-aiml-text text-base">{team.name}</h3>
                {team.description && (
                  <p className="text-xs text-aiml-muted mt-1 line-clamp-2">{team.description}</p>
                )}
              </div>

              <div className="flex items-center justify-between text-xs text-aiml-muted">
                <div className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" />
                  <span>{memberMap[team.id] ?? 0} members</span>
                </div>
                <div className="flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5" />
                  <span>{reportMap[team.id] ?? 0} reports</span>
                </div>
              </div>

              {team.leader && (
                <div className="text-xs text-aiml-muted border-t border-aiml-border pt-3">
                  Leader: <span className="text-aiml-blue">{(team.leader as unknown as { full_name: string })?.full_name || (team.leader as unknown as { email: string })?.email}</span>
                </div>
              )}

              <Link
                href={`/dashboard/reports?team=${team.id}`}
                className="btn-secondary w-full flex items-center justify-center gap-2 text-sm py-2"
              >
                <FileText className="w-3.5 h-3.5" /> View Reports
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
