'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Loader2, CalendarDays, BookOpen, FolderKanban, StickyNote } from 'lucide-react';
import { todayISO } from '@/lib/utils';
import type { DailyReport } from '@/types/database';

const schema = z.object({
  report_date: z.string().min(1, 'Date is required'),
  what_studied: z.string().min(3, 'Please describe what you studied'),
  project_done: z.string().min(3, 'Please describe project progress'),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface ReportFormProps {
  teamId: string;
  existing?: DailyReport;
  /** When leader edits a member's report */
  targetUserId?: string;
}

export default function ReportForm({ teamId, existing, targetUserId }: ReportFormProps) {
  const router = useRouter();
  const supabase = createClient();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      report_date: existing?.report_date ?? todayISO(),
      what_studied: existing?.what_studied ?? '',
      project_done: existing?.project_done ?? '',
      notes: existing?.notes ?? '',
    },
  });

  const onSubmit = async (values: FormValues) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const userId = targetUserId ?? user.id;

    if (existing) {
      // Update
      const { error } = await supabase
        .from('daily_reports')
        .update({
          report_date: values.report_date,
          what_studied: values.what_studied,
          project_done: values.project_done,
          notes: values.notes ?? '',
        })
        .eq('id', existing.id);

      if (error) {
        toast.error(error.message);
        return;
      }
      toast.success('Report updated!');
    } else {
      // Insert
      const { error } = await supabase.from('daily_reports').insert({
        user_id: userId,
        team_id: teamId,
        report_date: values.report_date,
        what_studied: values.what_studied,
        project_done: values.project_done,
        notes: values.notes ?? '',
      });

      if (error) {
        if (error.code === '23505') {
          toast.error('A report already exists for this date. Edit the existing one.');
        } else {
          toast.error(error.message);
        }
        return;
      }
      toast.success('Report submitted!');
    }

    router.push('/dashboard/reports');
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Date */}
      <div>
        <label className="block text-sm font-medium text-aiml-muted mb-2 flex items-center gap-2">
          <CalendarDays className="w-4 h-4" /> Report Date
        </label>
        <input
          {...register('report_date')}
          type="date"
          max={todayISO()}
          className="input-field"
          style={{ colorScheme: 'dark' }}
        />
        {errors.report_date && <p className="mt-1.5 text-xs text-red-400">{errors.report_date.message}</p>}
      </div>

      {/* What Studied */}
      <div>
        <label className="block text-sm font-medium text-aiml-muted mb-2 flex items-center gap-2">
          <BookOpen className="w-4 h-4" /> What I Studied
        </label>
        <textarea
          {...register('what_studied')}
          rows={4}
          placeholder="Describe concepts, papers, courses, or topics you studied today..."
          className="input-field resize-none"
        />
        {errors.what_studied && <p className="mt-1.5 text-xs text-red-400">{errors.what_studied.message}</p>}
      </div>

      {/* Project Done */}
      <div>
        <label className="block text-sm font-medium text-aiml-muted mb-2 flex items-center gap-2">
          <FolderKanban className="w-4 h-4" /> Project Progress
        </label>
        <textarea
          {...register('project_done')}
          rows={4}
          placeholder="Describe tasks completed, features built, or milestones reached..."
          className="input-field resize-none"
        />
        {errors.project_done && <p className="mt-1.5 text-xs text-red-400">{errors.project_done.message}</p>}
      </div>

      {/* Notes */}
      <div>
        <label className="block text-sm font-medium text-aiml-muted mb-2 flex items-center gap-2">
          <StickyNote className="w-4 h-4" /> Additional Notes <span className="text-aiml-muted font-normal">(optional)</span>
        </label>
        <textarea
          {...register('notes')}
          rows={3}
          placeholder="Any blockers, plans for tomorrow, or extra remarks..."
          className="input-field resize-none"
        />
      </div>

      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={isSubmitting} className="btn-primary flex items-center gap-2">
          {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
          {isSubmitting ? 'Saving…' : existing ? 'Update Report' : 'Submit Report'}
        </button>
        <button type="button" onClick={() => router.back()} className="btn-ghost">
          Cancel
        </button>
      </div>
    </form>
  );
}
