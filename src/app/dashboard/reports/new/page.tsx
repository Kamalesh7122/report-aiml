import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import ReportForm from '@/components/reports/ReportForm';
import { PlusCircle } from 'lucide-react';
import type { Profile } from '@/types/database';

export default async function NewReportPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/auth/login');

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single() as { data: Profile | null };
  if (!profile) redirect('/auth/login');

  // Staff cannot submit personal reports
  if (profile.role === 'staff') redirect('/dashboard');

  // Get user's team
  const { data: membership } = await supabase
    .from('team_members')
    .select('team_id')
    .eq('user_id', user.id)
    .single();

  if (!membership) {
    return (
      <div className="max-w-xl mx-auto glass-card p-8 text-center">
        <PlusCircle className="w-10 h-10 text-aiml-muted mx-auto mb-3 opacity-50" />
        <h2 className="text-lg font-semibold text-aiml-text mb-2">No Team Assigned</h2>
        <p className="text-aiml-muted text-sm">
          You need to be added to a team before you can submit reports. Contact your team leader.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-aiml-text flex items-center gap-2">
          <PlusCircle className="w-6 h-6 text-aiml-blue" />
          New Daily Report
        </h1>
        <p className="text-sm text-aiml-muted mt-1">
          Record what you studied and worked on today
        </p>
      </div>

      <div className="glass-card p-6">
        <ReportForm teamId={membership.team_id} />
      </div>
    </div>
  );
}
