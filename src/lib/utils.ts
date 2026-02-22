import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, parseISO } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateStr: string): string {
  return format(parseISO(dateStr), 'dd MMM yyyy');
}

export function todayISO(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function roleLabel(role: string): string {
  const map: Record<string, string> = {
    staff: 'Staff',
    team_leader: 'Team Leader',
    team_member: 'Team Member',
  };
  return map[role] ?? role;
}

export function roleBadgeColor(role: string): string {
  const map: Record<string, string> = {
    staff: 'bg-aiml-violet/20 text-violet-300 border-violet-500/30',
    team_leader: 'bg-aiml-blue/20 text-cyan-300 border-cyan-500/30',
    team_member: 'bg-aiml-green/20 text-emerald-300 border-emerald-500/30',
  };
  return map[role] ?? 'bg-gray-800 text-gray-300';
}
