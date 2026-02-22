'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, FileText, Users, Shield, User, ChevronLeft, ChevronRight,
  Brain, UsersRound, PlusCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/types/database';
import { useState } from 'react';

interface NavItem {
  href: string;
  label: string;
  icon: React.ElementType;
  roles: UserRole[];
}

const navItems: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['staff', 'team_leader', 'team_member'] },
  { href: '/dashboard/reports', label: 'My Reports', icon: FileText, roles: ['staff', 'team_leader', 'team_member'] },
  { href: '/dashboard/reports/new', label: 'New Report', icon: PlusCircle, roles: ['team_leader', 'team_member'] },
  { href: '/dashboard/team', label: 'My Team', icon: UsersRound, roles: ['team_leader', 'team_member'] },
  { href: '/dashboard/teams', label: 'All Teams', icon: Shield, roles: ['staff'] },
  { href: '/dashboard/users', label: 'Users', icon: Users, roles: ['staff'] },
  { href: '/dashboard/profile', label: 'Profile', icon: User, roles: ['staff', 'team_leader', 'team_member'] },
];

interface SidebarProps {
  role: UserRole;
}

export default function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  const filtered = navItems.filter((item) => item.roles.includes(role));

  return (
    <aside
      className={cn(
        'relative flex flex-col h-screen bg-aiml-surface border-r border-aiml-border',
        'transition-all duration-300 ease-in-out shrink-0',
        collapsed ? 'w-16' : 'w-60'
      )}
    >
      {/* Logo */}
      <div className={cn(
        'flex items-center gap-3 px-4 py-5 border-b border-aiml-border',
        collapsed && 'justify-center px-0'
      )}>
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-aiml-blue/30 to-aiml-violet/30 border border-aiml-blue/40 flex items-center justify-center shadow-glow-sm shrink-0">
          <Brain className="w-5 h-5 text-aiml-blue" />
        </div>
        {!collapsed && (
          <div>
            <p className="font-bold text-sm text-aiml-text leading-none">AIML Reports</p>
            <p className="text-xs text-aiml-muted mt-0.5 capitalize">{role.replace('_', ' ')}</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        {filtered.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href ||
            (item.href !== '/dashboard' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                collapsed ? 'justify-center' : '',
                isActive
                  ? 'bg-aiml-blue/15 text-aiml-blue border border-aiml-blue/25 shadow-glow-sm'
                  : 'text-aiml-muted hover:text-aiml-text hover:bg-white/5'
              )}
            >
              <Icon className={cn('shrink-0', collapsed ? 'w-5 h-5' : 'w-4 h-4')} />
              {!collapsed && item.label}
            </Link>
          );
        })}
      </nav>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed((v) => !v)}
        className="absolute -right-3 top-16 w-6 h-6 rounded-full bg-aiml-surface border border-aiml-border
          flex items-center justify-center text-aiml-muted hover:text-aiml-blue hover:border-aiml-blue/40
          transition-all duration-200 shadow-glass z-10"
        aria-label="Toggle sidebar"
      >
        {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
      </button>
    </aside>
  );
}
