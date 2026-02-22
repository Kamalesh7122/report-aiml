import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  color?: 'blue' | 'violet' | 'green' | 'pink';
}

const colorMap = {
  blue: {
    icon: 'text-aiml-blue',
    iconBg: 'bg-aiml-blue/15 border-aiml-blue/25',
    value: 'from-aiml-blue to-cyan-300',
    glow: 'hover:shadow-glow-sm hover:border-aiml-blue/30',
  },
  violet: {
    icon: 'text-violet-400',
    iconBg: 'bg-aiml-violet/15 border-violet-500/25',
    value: 'from-violet-400 to-purple-300',
    glow: 'hover:shadow-glow-violet hover:border-violet-500/30',
  },
  green: {
    icon: 'text-emerald-400',
    iconBg: 'bg-emerald-500/15 border-emerald-500/25',
    value: 'from-emerald-400 to-green-300',
    glow: 'hover:shadow-sm hover:border-emerald-500/30',
  },
  pink: {
    icon: 'text-pink-400',
    iconBg: 'bg-pink-500/15 border-pink-500/25',
    value: 'from-pink-400 to-rose-300',
    glow: 'hover:shadow-sm hover:border-pink-500/30',
  },
};

export default function StatsCard({ title, value, subtitle, icon: Icon, color = 'blue' }: StatsCardProps) {
  const c = colorMap[color];
  return (
    <div className={cn('glass-card p-5 flex items-start gap-4 transition-all duration-300 cursor-default', c.glow)}>
      <div className={cn('w-11 h-11 rounded-xl border flex items-center justify-center shrink-0', c.iconBg)}>
        <Icon className={cn('w-5 h-5', c.icon)} />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-aiml-muted font-medium uppercase tracking-widest">{title}</p>
        <p className={cn('text-2xl font-bold bg-gradient-to-r bg-clip-text text-transparent mt-0.5', c.value)}>
          {value}
        </p>
        {subtitle && <p className="text-xs text-aiml-muted mt-1">{subtitle}</p>}
      </div>
    </div>
  );
}
