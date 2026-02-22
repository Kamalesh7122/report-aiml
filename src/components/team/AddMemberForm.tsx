'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import { Loader2, UserPlus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const schema = z.object({ email: z.string().email('Enter a valid email') });
type FormValues = z.infer<typeof schema>;

interface AddMemberFormProps {
  teamId: string;
  onAdded: () => void;
}

export default function AddMemberForm({ teamId, onAdded }: AddMemberFormProps) {
  const supabase = createClient();
  const [open, setOpen] = useState(false);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (values: FormValues) => {
    // Find profile by email
    const { data: targetProfile, error: pfErr } = await supabase
      .from('profiles')
      .select('id, full_name')
      .eq('email', values.email)
      .single();

    if (pfErr || !targetProfile) {
      toast.error('User not found. Make sure they have an account.');
      return;
    }

    // Add to team
    const { error } = await supabase.from('team_members').insert({
      team_id: teamId,
      user_id: targetProfile.id,
    });

    if (error) {
      if (error.code === '23505') {
        toast.error('User is already in this team.');
      } else {
        toast.error(error.message);
      }
      return;
    }

    toast.success(`${targetProfile.full_name || values.email} added to team!`);
    reset();
    setOpen(false);
    onAdded();
  };

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="btn-primary flex items-center gap-2 text-sm">
        <UserPlus className="w-4 h-4" /> Add Member
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex items-start gap-2">
      <div>
        <input
          {...register('email')}
          type="email"
          placeholder="member@example.com"
          autoFocus
          className="input-field text-sm py-2"
        />
        {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email.message}</p>}
      </div>
      <button type="submit" disabled={isSubmitting} className="btn-primary flex items-center gap-1.5 text-sm py-2">
        {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
        {isSubmitting ? 'Adding…' : 'Add'}
      </button>
      <button type="button" onClick={() => { setOpen(false); reset(); }} className="btn-ghost py-2 text-sm">
        Cancel
      </button>
    </form>
  );
}
