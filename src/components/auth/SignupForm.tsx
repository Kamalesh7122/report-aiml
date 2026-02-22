'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { signUp } from '@/app/auth/actions';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { Eye, EyeOff, Loader2, Mail, Lock, User } from 'lucide-react';

const schema = z.object({
  full_name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirm_password: z.string(),
}).refine((d) => d.password === d.confirm_password, {
  message: 'Passwords do not match',
  path: ['confirm_password'],
});

type FormValues = z.infer<typeof schema>;

export default function SignupForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [done, setDone] = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (values: FormValues) => {
    const result = await signUp(values.full_name, values.email, values.password);
    if (result?.error) {
      toast.error(result.error);
      return;
    }
    if (result?.message) {
      toast.success(result.message);
      setDone(true);
    }
  };

  if (done) {
    return (
      <div className="text-center py-4 space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-aiml-green/15 border border-emerald-500/30 flex items-center justify-center mx-auto">
          <span className="text-2xl">✉️</span>
        </div>
        <p className="text-aiml-text font-semibold">Check your inbox</p>
        <p className="text-sm text-aiml-muted">Click the confirmation link in your email, then sign in.</p>
        <Link href="/auth/login" className="btn-primary inline-flex mt-2">Go to Sign In</Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Full Name */}
      <div>
        <label className="block text-sm font-medium text-aiml-muted mb-2">Full Name</label>
        <div className="relative">
          <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-aiml-muted" />
          <input {...register('full_name')} type="text" placeholder="Jane Doe" autoComplete="name" className="input-field pl-10" />
        </div>
        {errors.full_name && <p className="mt-1.5 text-xs text-red-400">{errors.full_name.message}</p>}
      </div>

      {/* Email */}
      <div>
        <label className="block text-sm font-medium text-aiml-muted mb-2">Email Address</label>
        <div className="relative">
          <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-aiml-muted" />
          <input {...register('email')} type="email" placeholder="you@example.com" autoComplete="email" className="input-field pl-10" />
        </div>
        {errors.email && <p className="mt-1.5 text-xs text-red-400">{errors.email.message}</p>}
      </div>

      {/* Password */}
      <div>
        <label className="block text-sm font-medium text-aiml-muted mb-2">Password</label>
        <div className="relative">
          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-aiml-muted" />
          <input {...register('password')} type={showPassword ? 'text' : 'password'} placeholder="••••••••" autoComplete="new-password" className="input-field pl-10 pr-10" />
          <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-aiml-muted hover:text-aiml-text transition-colors">
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        {errors.password && <p className="mt-1.5 text-xs text-red-400">{errors.password.message}</p>}
      </div>

      {/* Confirm Password */}
      <div>
        <label className="block text-sm font-medium text-aiml-muted mb-2">Confirm Password</label>
        <div className="relative">
          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-aiml-muted" />
          <input {...register('confirm_password')} type={showPassword ? 'text' : 'password'} placeholder="••••••••" autoComplete="new-password" className="input-field pl-10" />
        </div>
        {errors.confirm_password && <p className="mt-1.5 text-xs text-red-400">{errors.confirm_password.message}</p>}
      </div>

      <button type="submit" disabled={isSubmitting} className="btn-primary w-full flex items-center justify-center gap-2 mt-2">
        {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
        {isSubmitting ? 'Creating account…' : 'Create Account'}
      </button>

      <p className="text-center text-sm text-aiml-muted">
        Already have an account?{' '}
        <Link href="/auth/login" className="text-aiml-blue hover:text-cyan-300 font-medium transition-colors">Sign in</Link>
      </p>
    </form>
  );
}
