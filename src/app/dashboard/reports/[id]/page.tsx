import { createClient } from '@/lib/supabase/server';
import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import { formatDate } from '@/lib/utils';
import ReportForm from '@/components/reports/ReportForm';
import DeleteReportButton from '@/components/reports/DeleteReportButton';
import { CalendarDays, BookOpen, FolderKanban, StickyNote, Pencil, ArrowLeft } from 'lucide-react';
import type { Profile, DailyReport } from '@/types/database';

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ edit?: string }>;
}

export default async function ReportDetailPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { edit } = await searchParams;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/auth/login');

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single() as { data: Profile | null };
  if (!profile) redirect('/auth/login');

  const { data: report } = await supabase
    .from('daily_reports')
    .select('*, profile:profiles(*), team:teams(name)')
    .eq('id', id)
    .single() as { data: (DailyReport & { profile: Profile; team: { name: string } }) | null };

  if (!report) notFound();

  const isOwn = report.user_id === user.id;
  const canEdit =
    profile.role === 'staff' ||
    profile.role === 'team_leader' ||
    isOwn;
  const canDelete = profile.role === 'staff' || profile.role === 'team_leader';

  const isEditing = edit === '1' && canEdit;

  return (
    <div className="max-w-2xl space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/dashboard/reports" className="btn-ghost flex items-center gap-1.5 text-sm">
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>
        <div className="flex-1" />
        {canEdit && !isEditing && (
          <Link href={`/dashboard/reports/${id}?edit=1`} className="btn-secondary flex items-center gap-2 text-sm">
            <Pencil className="w-3.5 h-3.5" /> Edit
          </Link>
        )}
        {canDelete && !isEditing && <DeleteReportButton reportId={id} />}
      </div>

      {isEditing ? (
        <div className="glass-card p-6">
          <h2 className="section-title mb-5">Edit Report</h2>
          <ReportForm teamId={report.team_id} existing={report} targetUserId={report.user_id} />
        </div>
      ) : (
        <div className="glass-card p-6 space-y-6">
          {/* Meta */}
          <div className="flex items-start justify-between gap-4 pb-5 border-b border-aiml-border">
            <div>
              <div className="flex items-center gap-2 text-aiml-muted text-xs mb-1">
                <CalendarDays className="w-3.5 h-3.5" />
                {formatDate(report.report_date)}
                {!isOwn && (
                  <span className="text-aiml-muted">·</span>
                )}
                {!isOwn && (
                  <span className="text-aiml-blue">{report.profile?.full_name || 'Unknown'}</span>
                )}
              </div>
              <h2 className="text-lg font-semibold text-aiml-text">
                Daily Progress Report
              </h2>
              <p className="text-xs text-aiml-muted mt-0.5">
                Team: <span className="text-aiml-text">{(report.team as unknown as { name: string })?.name || '—'}</span>
              </p>
            </div>
          </div>

          {/* What Studied */}
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-aiml-muted uppercase tracking-widest mb-3">
              <BookOpen className="w-4 h-4 text-aiml-blue" /> What I Studied
            </h3>
            <p className="text-aiml-text leading-relaxed whitespace-pre-wrap text-sm bg-white/[0.03] rounded-xl p-4 border border-aiml-border">
              {report.what_studied}
            </p>
          </div>

          {/* Project */}
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-aiml-muted uppercase tracking-widest mb-3">
              <FolderKanban className="w-4 h-4 text-aiml-violet" /> Project Progress
            </h3>
            <p className="text-aiml-text leading-relaxed whitespace-pre-wrap text-sm bg-white/[0.03] rounded-xl p-4 border border-aiml-border">
              {report.project_done}
            </p>
          </div>

          {/* Notes */}
          {report.notes && (
            <div>
              <h3 className="flex items-center gap-2 text-sm font-semibold text-aiml-muted uppercase tracking-widest mb-3">
                <StickyNote className="w-4 h-4 text-aiml-green" /> Additional Notes
              </h3>
              <p className="text-aiml-text leading-relaxed whitespace-pre-wrap text-sm bg-white/[0.03] rounded-xl p-4 border border-aiml-border">
                {report.notes}
              </p>
            </div>
          )}

          <p className="text-xs text-aiml-muted border-t border-aiml-border pt-4">
            Submitted {formatDate(report.created_at.slice(0, 10))}
            {report.updated_at !== report.created_at && ` · Updated ${formatDate(report.updated_at.slice(0, 10))}`}
          </p>
        </div>
      )}
    </div>
  );
}
