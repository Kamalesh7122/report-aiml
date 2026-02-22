'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import { Loader2, Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';

const schema = z.object({
  name: z.string().min(2, 'Team name must be at least 2 characters'),
  description: z.string().optional(),
  leader_email: z.string().email('Enter a valid email').optional().or(z.literal('')),
});

type FormValues = z.infer<typeof schema>;

export default function CreateTeamForm() {
  const supabase = createClient();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (values: FormValues) => {
    let leaderId: string | null = null;

    if (values.leader_email) {
      const { data: leaderProfile } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', values.leader_email)
        .single();
      if (leaderProfile) {
        leaderId = leaderProfile.id;
        // Ensure they are team_leader role
        await supabase.from('profiles').update({ role: 'team_leader' }).eq('id', leaderId);
      }
    }

    const { error } = await supabase.from('teams').insert({
      name: values.name,
      description: values.description || null,
      leader_id: leaderId,
    });

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success(`Team "${values.name}" created!`);
    reset();
    setOpen(false);
    router.refresh();
  };

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="btn-primary flex items-center gap-2 text-sm">
        <Plus className="w-4 h-4" /> Create Team
      </button>
    );
  }

  return (
    <div className="glass-card p-5 space-y-4">
      <h3 className="font-semibold text-aiml-text">Create New Team</h3>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-aiml-muted mb-1.5">Team Name *</label>
          <input {...register('name')} placeholder="e.g. Alpha Team" className="input-field" />
          {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-aiml-muted mb-1.5">Description</label>
          <input {...register('description')} placeholder="Optional description" className="input-field" />
        </div>
        <div>
          <label className="block text-sm font-medium text-aiml-muted mb-1.5">Leader Email (optional)</label>
          <input {...register('leader_email')} type="email" placeholder="leader@example.com" className="input-field" />
          {errors.leader_email && <p className="text-xs text-red-400 mt-1">{errors.leader_email.message}</p>}
        </div>
        <div className="flex gap-3">
          <button type="submit" disabled={isSubmitting} className="btn-primary flex items-center gap-2 text-sm">
            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {isSubmitting ? 'Creating…' : 'Create Team'}
          </button>
          <button type="button" onClick={() => { setOpen(false); reset(); }} className="btn-ghost text-sm">Cancel</button>
        </div>
      </form>
    </div>
  );
}
