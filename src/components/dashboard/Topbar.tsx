'use client';

import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { LogOut, Bell } from 'lucide-react';
import { getInitials, roleBadgeColor, roleLabel } from '@/lib/utils';
import type { Profile } from '@/types/database';
import { cn } from '@/lib/utils';

interface TopbarProps {
  profile: Profile;
  title?: string;
}

export default function Topbar({ profile, title }: TopbarProps) {
  const router = useRouter();
  const supabase = createClient();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast.success('Signed out');
    router.push('/auth/login');
    router.refresh();
  };

  return (
    <header className="h-16 flex items-center justify-between px-6 border-b border-aiml-border bg-aiml-surface/50 backdrop-blur-sm shrink-0">
      {/* Page title */}
      <h2 className="text-lg font-semibold text-aiml-text">{title || 'Dashboard'}</h2>

      <div className="flex items-center gap-3">
        {/* Notification bell (placeholder) */}
        <button className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-aiml-muted hover:text-aiml-blue hover:border-aiml-blue/30 transition-all duration-200">
          <Bell className="w-4 h-4" />
        </button>

        {/* Role badge */}
        <span className={cn('badge text-xs hidden sm:inline-flex', roleBadgeColor(profile.role))}>
          {roleLabel(profile.role)}
        </span>

        {/* Avatar */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-aiml-blue/30 to-aiml-violet/30 border border-aiml-blue/30 flex items-center justify-center text-aiml-blue font-semibold text-sm">
            {getInitials(profile.full_name || profile.email)}
          </div>
          <div className="hidden md:block">
            <p className="text-sm font-medium text-aiml-text leading-none">{profile.full_name || 'User'}</p>
            <p className="text-xs text-aiml-muted mt-0.5 truncate max-w-[140px]">{profile.email}</p>
          </div>
        </div>

        {/* Sign out */}
        <button
          onClick={handleSignOut}
          className="btn-ghost flex items-center gap-1.5 text-xs"
          title="Sign out"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">Sign out</span>
        </button>
      </div>
    </header>
  );
}
