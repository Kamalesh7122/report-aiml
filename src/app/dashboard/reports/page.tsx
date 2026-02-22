import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { formatDate, todayISO, getInitials } from '@/lib/utils';
import { FileText, PlusCircle, CalendarDays } from 'lucide-react';
import type { Profile, DailyReport } from '@/types/database';

export default async function ReportsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/auth/login');

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single() as { data: Profile | null };
  if (!profile) redirect('/auth/login');

  // Build query based on role
  let query = supabase
    .from('daily_reports')
    .select('*, profile:profiles(full_name, email, avatar_url), team:teams(name)')
    .order('report_date', { ascending: false });

  if (profile.role === 'team_member') {
    query = query.eq('user_id', user.id);
  }

  const { data: reports } = await query;
  const allReports = (reports ?? []) as unknown as (DailyReport & { profile: Profile; team: { name: string } })[];

  const canCreate = profile.role !== 'staff';

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-aiml-text">Daily Reports</h1>
          <p className="text-sm text-aiml-muted mt-1">
            {profile.role === 'staff' ? 'All department reports' :
             profile.role === 'team_leader' ? 'Your team\'s reports' :
             'Your personal reports'}
          </p>
        </div>
        {canCreate && (
          <Link href="/dashboard/reports/new" className="btn-primary flex items-center gap-2 text-sm">
            <PlusCircle className="w-4 h-4" />
            New Report
          </Link>
        )}
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        {allReports.length === 0 ? (
          <div className="text-center py-16">
            <FileText className="w-12 h-12 text-aiml-muted mx-auto mb-3 opacity-40" />
            <p className="text-aiml-muted">No reports found.</p>
            {canCreate && (
              <Link href="/dashboard/reports/new" className="btn-primary inline-flex mt-4 gap-2 text-sm">
                <PlusCircle className="w-4 h-4" /> Submit your first report
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-aiml-muted text-xs uppercase tracking-widest border-b border-aiml-border bg-white/[0.02]">
                  <th className="text-left px-6 py-4 font-medium">Member</th>
                  <th className="text-left px-4 py-4 font-medium">Team</th>
                  <th className="text-left px-4 py-4 font-medium">Date</th>
                  <th className="text-left px-4 py-4 font-medium hidden md:table-cell">Studied</th>
                  <th className="text-left px-4 py-4 font-medium hidden lg:table-cell">Project</th>
                  <th className="text-right px-6 py-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {allReports.map((r) => {
                  const isOwn = r.user_id === user.id;
                  const canEdit = profile.role === 'staff' || profile.role === 'team_leader' || isOwn;
                  return (
                    <tr key={r.id} className="glossy-row">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-aiml-blue/20 to-aiml-violet/20 border border-aiml-blue/20 flex items-center justify-center text-aiml-blue text-xs font-bold shrink-0">
                            {getInitials(r.profile?.full_name || r.profile?.email || 'U')}
                          </div>
                          <span className="text-aiml-text font-medium truncate max-w-[130px]">
                            {r.profile?.full_name || r.profile?.email}
                            {isOwn && <span className="ml-1.5 text-xs text-aiml-muted">(you)</span>}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-aiml-muted text-xs">{(r.team as unknown as { name: string })?.name || '—'}</td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 text-aiml-muted">
                          <CalendarDays className="w-3.5 h-3.5" />
                          {formatDate(r.report_date)}
                          {r.report_date === todayISO() && (
                            <span className="badge bg-aiml-green/15 text-emerald-400 border-emerald-500/25 text-[10px] ml-1">Today</span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4 text-aiml-muted hidden md:table-cell max-w-[200px]">
                        <p className="truncate">{r.what_studied}</p>
                      </td>
                      <td className="px-4 py-4 text-aiml-muted hidden lg:table-cell max-w-[200px]">
                        <p className="truncate">{r.project_done}</p>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-3">
                          <Link href={`/dashboard/reports/${r.id}`} className="text-xs text-aiml-blue hover:text-cyan-300 transition-colors font-medium">
                            View
                          </Link>
                          {canEdit && (
                            <Link href={`/dashboard/reports/${r.id}?edit=1`} className="text-xs text-aiml-muted hover:text-aiml-text transition-colors font-medium">
                              Edit
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
