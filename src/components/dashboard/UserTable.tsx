'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import { Loader2, TrendingUp } from 'lucide-react';
import type { Profile } from '@/types/database';
import { roleLabel, roleBadgeColor, getInitials } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface UserTableProps {
  users: Profile[];
}

export default function UserTable({ users: initialUsers }: UserTableProps) {
  const supabase = createClient();
  const [users, setUsers] = useState(initialUsers);
  const [loading, setLoading] = useState<string | null>(null);

  const promoteToLeader = async (userId: string, name: string) => {
    setLoading(userId);
    const { error } = await supabase
      .from('profiles')
      .update({ role: 'team_leader' })
      .eq('id', userId);

    setLoading(null);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success(`${name} promoted to Team Leader!`);
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, role: 'team_leader' } : u))
    );
  };

  const demoteToMember = async (userId: string, name: string) => {
    setLoading(userId);
    const { error } = await supabase
      .from('profiles')
      .update({ role: 'team_member' })
      .eq('id', userId);

    setLoading(null);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success(`${name} changed to Team Member.`);
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, role: 'team_member' } : u))
    );
  };

  return (
    <div className="glass-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-aiml-muted text-xs uppercase tracking-widest border-b border-aiml-border bg-white/[0.02]">
              <th className="text-left px-6 py-4 font-medium">User</th>
              <th className="text-left px-4 py-4 font-medium">Email</th>
              <th className="text-left px-4 py-4 font-medium">Role</th>
              <th className="text-right px-6 py-4 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="glossy-row">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-aiml-blue/20 to-aiml-violet/20 border border-aiml-blue/20 flex items-center justify-center text-aiml-blue text-xs font-bold shrink-0">
                      {getInitials(u.full_name || u.email)}
                    </div>
                    <span className="text-aiml-text font-medium">{u.full_name || '—'}</span>
                  </div>
                </td>
                <td className="px-4 py-4 text-aiml-muted text-xs">{u.email}</td>
                <td className="px-4 py-4">
                  <span className={cn('badge', roleBadgeColor(u.role))}>{roleLabel(u.role)}</span>
                </td>
                <td className="px-6 py-4 text-right">
                  {u.role === 'team_member' && (
                    <button
                      onClick={() => promoteToLeader(u.id, u.full_name || u.email)}
                      disabled={loading === u.id}
                      className="btn-secondary text-xs flex items-center gap-1.5 ml-auto"
                    >
                      {loading === u.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <TrendingUp className="w-3.5 h-3.5" />}
                      Promote to Leader
                    </button>
                  )}
                  {u.role === 'team_leader' && (
                    <button
                      onClick={() => demoteToMember(u.id, u.full_name || u.email)}
                      disabled={loading === u.id}
                      className="btn-ghost text-xs flex items-center gap-1.5 ml-auto text-aiml-muted"
                    >
                      {loading === u.id ? <Loader2 className="w-3 h-3 animate-spin" /> : null}
                      Set as Member
                    </button>
                  )}
                  {u.role === 'staff' && (
                    <span className="text-xs text-aiml-muted">Staff (protected)</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
