import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { formatDate, getInitials, roleBadgeColor, roleLabel } from '@/lib/utils';
import { UsersRound, FileText, CalendarDays } from 'lucide-react';
import type { Profile, TeamMember, DailyReport } from '@/types/database';
import AddMemberForm from '@/components/team/AddMemberForm';
import RemoveMemberButton from '@/components/team/RemoveMemberButton';

export default async function TeamPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/auth/login');

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single() as { data: Profile | null };
  if (!profile) redirect('/auth/login');

  // Members can view their team (read-only), leaders can manage
  let team = null;
  let members: (TeamMember & { profile: Profile })[] = [];
  let recentReports: (DailyReport & { profile: Profile })[] = [];

  if (profile.role === 'team_leader') {
    const { data: t } = await supabase.from('teams').select('*').eq('leader_id', user.id).single();
    team = t;
  } else if (profile.role === 'team_member') {
    const { data: mem } = await supabase.from('team_members').select('team_id').eq('user_id', user.id).single();
    if (mem) {
      const { data: t } = await supabase.from('teams').select('*').eq('id', mem.team_id).single();
      team = t;
    }
  } else {
    redirect('/dashboard/teams');
  }

  if (!team) {
    return (
      <div className="max-w-xl mx-auto glass-card p-8 text-center">
        <UsersRound className="w-10 h-10 text-aiml-muted mx-auto mb-3 opacity-50" />
        <h2 className="text-lg font-semibold text-aiml-text mb-2">No Team Yet</h2>
        <p className="text-aiml-muted text-sm">
          {profile.role === 'team_leader'
            ? 'You have not been assigned a team. Please contact staff.'
            : 'You have not been added to a team yet. Contact your team leader.'}
        </p>
      </div>
    );
  }

  // Load members
  const { data: membersData } = await supabase
    .from('team_members')
    .select('*, profile:profiles(*)')
    .eq('team_id', team.id)
    .order('joined_at', { ascending: true });

  members = (membersData ?? []) as unknown as (TeamMember & { profile: Profile })[];

  // Recent reports for this team
  const { data: reportsData } = await supabase
    .from('daily_reports')
    .select('*, profile:profiles(full_name, email)')
    .eq('team_id', team.id)
    .order('report_date', { ascending: false })
    .limit(10);

  recentReports = (reportsData ?? []) as unknown as (DailyReport & { profile: Profile })[];

  const isLeader = profile.role === 'team_leader';

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-aiml-text flex items-center gap-2">
          <UsersRound className="w-6 h-6 text-aiml-blue" />
          {team.name}
        </h1>
        {team.description && (
          <p className="text-sm text-aiml-muted mt-1">{team.description}</p>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Members panel */}
        <div className="lg:col-span-2 glass-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="section-title">Members ({members.length})</h3>
            {isLeader && <AddMemberForm teamId={team.id} onAdded={() => {}} />}
          </div>

          {members.length === 0 ? (
            <p className="text-sm text-aiml-muted py-4 text-center">No members yet.</p>
          ) : (
            <div className="space-y-2">
              {members.map((m) => (
                <div key={m.id} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-aiml-border hover:border-aiml-blue/20 transition-all group">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-aiml-blue/20 to-aiml-violet/20 border border-aiml-blue/20 flex items-center justify-center text-aiml-blue text-xs font-bold shrink-0">
                    {getInitials(m.profile?.full_name || m.profile?.email || 'U')}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-aiml-text truncate">{m.profile?.full_name || '—'}</p>
                    <p className="text-xs text-aiml-muted truncate">{m.profile?.email}</p>
                  </div>
                  {isLeader && m.profile?.id !== user.id && (
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                      <RemoveMemberButton memberId={m.id} memberName={m.profile?.full_name || 'Member'} onRemoved={() => {}} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Reports panel */}
        <div className="lg:col-span-3 glass-card overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-aiml-border">
            <h3 className="section-title flex items-center gap-2">
              <FileText className="w-4 h-4 text-aiml-blue" /> Recent Reports
            </h3>
            <Link href="/dashboard/reports" className="text-xs text-aiml-blue hover:text-cyan-300 font-medium transition-colors">View all →</Link>
          </div>

          {recentReports.length === 0 ? (
            <div className="py-10 text-center text-sm text-aiml-muted">No reports yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-aiml-muted text-xs uppercase tracking-widest border-b border-aiml-border bg-white/[0.02]">
                    <th className="text-left px-5 py-3 font-medium">Member</th>
                    <th className="text-left px-4 py-3 font-medium">Date</th>
                    <th className="text-right px-5 py-3 font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {recentReports.map((r) => (
                    <tr key={r.id} className="glossy-row">
                      <td className="px-5 py-3">
                        <p className="text-aiml-text font-medium truncate max-w-[120px]">
                          {r.profile?.full_name || 'Unknown'}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-aiml-muted flex items-center gap-1.5 text-xs">
                        <CalendarDays className="w-3 h-3" />{formatDate(r.report_date)}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="flex items-center justify-end gap-3">
                          <Link href={`/dashboard/reports/${r.id}`} className="text-xs text-aiml-blue hover:text-cyan-300 font-medium transition-colors">View</Link>
                          {isLeader && (
                            <Link href={`/dashboard/reports/${r.id}?edit=1`} className="text-xs text-aiml-muted hover:text-aiml-text font-medium transition-colors">Edit</Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
