import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { Users } from 'lucide-react';
import type { Profile } from '@/types/database';
import UserTable from '@/components/dashboard/UserTable';

export default async function UsersPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/auth/login');

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single() as { data: Profile | null };
  if (!profile || profile.role !== 'staff') redirect('/dashboard');

  const { data: users } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false }) as { data: Profile[] | null };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold text-aiml-text flex items-center gap-2">
          <Users className="w-6 h-6 text-aiml-blue" /> User Management
        </h1>
        <p className="text-sm text-aiml-muted mt-1">
          {users?.length ?? 0} users — promote team members to team leaders
        </p>
      </div>

      <UserTable users={users ?? []} />
    </div>
  );
}
