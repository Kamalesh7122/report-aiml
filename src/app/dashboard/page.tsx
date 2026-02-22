import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import StatsCard from '@/components/dashboard/StatsCard';
import { FileText, Users, CalendarCheck, TrendingUp } from 'lucide-react';
import { formatDate, todayISO } from '@/lib/utils';
import Link from 'next/link';
import type { Profile, DailyReport } from '@/types/database';

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/auth/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single() as { data: Profile | null };

  if (!profile) redirect('/auth/login');

  const today = todayISO();

  // Fetch stats based on role
  let totalReports = 0;
  let todayReports = 0;
  let teamSize = 0;
  let recentReports: (DailyReport & { profile: Profile })[] = [];

  if (profile.role === 'staff') {
    const [{ count: rc }, { count: tc }, { count: uc }, { data: recent }] = await Promise.all([
      supabase.from('daily_reports').select('*', { count: 'exact', head: true }),
      supabase.from('daily_reports').select('*', { count: 'exact', head: true }).eq('report_date', today),
      supabase.from('profiles').select('*', { count: 'exact', head: true }),
      supabase.from('daily_reports').select('*, profile:profiles(*), team:teams(name)').order('report_date', { ascending: false }).limit(6),
    ]);
    totalReports = rc ?? 0;
    todayReports = tc ?? 0;
    teamSize = uc ?? 0;
    recentReports = (recent ?? []) as unknown as (DailyReport & { profile: Profile })[];
  } else if (profile.role === 'team_leader') {
    const { data: myTeam } = await supabase.from('teams').select('id').eq('leader_id', user.id).single();
    if (myTeam) {
      const [{ count: rc }, { count: tc }, { count: mc }, { data: recent }] = await Promise.all([
        supabase.from('daily_reports').select('*', { count: 'exact', head: true }).eq('team_id', myTeam.id),
        supabase.from('daily_reports').select('*', { count: 'exact', head: true }).eq('team_id', myTeam.id).eq('report_date', today),
        supabase.from('team_members').select('*', { count: 'exact', head: true }).eq('team_id', myTeam.id),
        supabase.from('daily_reports').select('*, profile:profiles(*), team:teams(name)').eq('team_id', myTeam.id).order('report_date', { ascending: false }).limit(6),
      ]);
      totalReports = rc ?? 0;
      todayReports = tc ?? 0;
      teamSize = mc ?? 0;
      recentReports = (recent ?? []) as unknown as (DailyReport & { profile: Profile })[];
    }
  } else {
    // Team member
    const [{ count: rc }, { count: tc }] = await Promise.all([
      supabase.from('daily_reports').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
      supabase.from('daily_reports').select('*', { count: 'exact', head: true }).eq('user_id', user.id).eq('report_date', today),
    ]);
    totalReports = rc ?? 0;
    todayReports = tc ?? 0;
    const { data: recent } = await supabase
      .from('daily_reports')
      .select('*, profile:profiles(*), team:teams(name)')
      .eq('user_id', user.id)
      .order('report_date', { ascending: false })
      .limit(6);
    recentReports = (recent ?? []) as unknown as (DailyReport & { profile: Profile })[];
  }

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-aiml-text">
          Good {getGreeting()},{' '}
          <span className="bg-gradient-to-r from-aiml-blue to-cyan-300 bg-clip-text text-transparent">
            {profile.full_name.split(' ')[0] || 'there'}!
          </span>
        </h1>
        <p className="text-aiml-muted text-sm mt-1">
          {formatDate(today)} — Here&apos;s your overview
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatsCard title="Total Reports" value={totalReports} icon={FileText} color="blue" subtitle="All time" />
        <StatsCard title="Reports Today" value={todayReports} icon={CalendarCheck} color="green" subtitle={formatDate(today)} />
        {profile.role !== 'team_member' && (
          <StatsCard title={profile.role === 'staff' ? 'Total Users' : 'Team Members'} value={teamSize} icon={Users} color="violet" />
        )}
        <StatsCard title="Streak" value="—" icon={TrendingUp} color="pink" subtitle="Coming soon" />
      </div>

      {/* Recent Reports */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="section-title">Recent Reports</h3>
          <Link href="/dashboard/reports" className="text-xs text-aiml-blue hover:text-cyan-300 transition-colors font-medium">
            View all →
          </Link>
        </div>

        {recentReports.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-10 h-10 text-aiml-muted mx-auto mb-3 opacity-50" />
            <p className="text-aiml-muted text-sm">No reports yet.</p>
            <Link href="/dashboard/reports/new" className="btn-primary inline-flex mt-4 text-xs">
              Submit first report
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-aiml-muted text-xs uppercase tracking-widest border-b border-aiml-border">
                  <th className="text-left pb-3 font-medium">Member</th>
                  <th className="text-left pb-3 font-medium">Date</th>
                  <th className="text-left pb-3 font-medium hidden md:table-cell">Studied</th>
                  <th className="text-left pb-3 font-medium hidden lg:table-cell">Project</th>
                  <th className="text-right pb-3 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {recentReports.map((r) => (
                  <tr key={r.id} className="glossy-row">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-aiml-blue/15 border border-aiml-blue/20 flex items-center justify-center text-aiml-blue text-xs font-bold shrink-0">
                          {(r.profile?.full_name || 'U')[0].toUpperCase()}
                        </div>
                        <span className="text-aiml-text font-medium truncate max-w-[120px]">
                          {r.profile?.full_name || 'Unknown'}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-aiml-muted whitespace-nowrap">{formatDate(r.report_date)}</td>
                    <td className="py-3 pr-4 text-aiml-muted hidden md:table-cell max-w-[200px] truncate">{r.what_studied}</td>
                    <td className="py-3 pr-4 text-aiml-muted hidden lg:table-cell max-w-[200px] truncate">{r.project_done}</td>
                    <td className="py-3 text-right">
                      <Link href={`/dashboard/reports/${r.id}`} className="text-xs text-aiml-blue hover:text-cyan-300 transition-colors font-medium">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
