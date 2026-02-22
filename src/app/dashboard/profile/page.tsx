import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import type { Profile } from '@/types/database';
import ProfileForm from '@/components/dashboard/ProfileForm';

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/auth/login');

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single() as { data: Profile | null };
  if (!profile) redirect('/auth/login');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-aiml-text">My Profile</h1>
        <p className="text-sm text-aiml-muted mt-1">View and update your account details</p>
      </div>
      <ProfileForm profile={profile} />
    </div>
  );
}
