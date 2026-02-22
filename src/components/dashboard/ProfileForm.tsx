'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import { Loader2, User } from 'lucide-react';
import { getInitials, roleBadgeColor, roleLabel } from '@/lib/utils';
import { cn } from '@/lib/utils';
import type { Profile } from '@/types/database';

const schema = z.object({ full_name: z.string().min(2, 'Name must be at least 2 characters') });
type FormValues = z.infer<typeof schema>;

interface ProfileFormProps {
  profile: Profile;
}

export default function ProfileForm({ profile: initial }: ProfileFormProps) {
  const supabase = createClient();
  const [profile, setProfile] = useState(initial);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { full_name: initial.full_name },
  });

  const onSubmit = async (values: FormValues) => {
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: values.full_name })
      .eq('id', profile.id);

    if (error) {
      toast.error(error.message);
      return;
    }

    setProfile((p) => ({ ...p, full_name: values.full_name }));
    toast.success('Profile updated!');
  };

  return (
    <div className="space-y-6 max-w-lg">
      {/* Avatar */}
      <div className="flex items-center gap-5">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-aiml-blue/30 to-aiml-violet/30 border border-aiml-blue/30 flex items-center justify-center text-aiml-blue text-2xl font-bold shadow-glow">
          {getInitials(profile.full_name || profile.email)}
        </div>
        <div>
          <h3 className="text-lg font-semibold text-aiml-text">{profile.full_name || 'Your Name'}</h3>
          <p className="text-sm text-aiml-muted">{profile.email}</p>
          <span className={cn('badge mt-1.5', roleBadgeColor(profile.role))}>
            {roleLabel(profile.role)}
          </span>
        </div>
      </div>

      {/* Form */}
      <div className="glass-card p-6 space-y-5">
        <h3 className="section-title flex items-center gap-2">
          <User className="w-4 h-4 text-aiml-blue" /> Edit Profile
        </h3>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-aiml-muted mb-2">Full Name</label>
            <input {...register('full_name')} type="text" className="input-field" />
            {errors.full_name && <p className="mt-1.5 text-xs text-red-400">{errors.full_name.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-aiml-muted mb-2">Email</label>
            <input type="email" value={profile.email} readOnly className="input-field opacity-60 cursor-not-allowed" />
            <p className="text-xs text-aiml-muted mt-1.5">Email cannot be changed here.</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-aiml-muted mb-2">Role</label>
            <input value={roleLabel(profile.role)} readOnly className="input-field opacity-60 cursor-not-allowed" />
            <p className="text-xs text-aiml-muted mt-1.5">Role is managed by staff.</p>
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-primary flex items-center gap-2">
            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {isSubmitting ? 'Saving…' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
}
