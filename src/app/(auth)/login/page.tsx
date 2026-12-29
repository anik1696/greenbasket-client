'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';
import { FcGoogle } from 'react-icons/fc';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { extractErrorMessage, getDashboardPath } from '@/lib/utils';

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get('redirect');
  const { login, loginWithGoogle } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error('Please enter both your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const loggedUser = await login(email.trim(), password);
      toast.success(`Welcome back, ${loggedUser.name.split(' ')[0]}!`);
      if (redirectParam && redirectParam.startsWith('/')) {
        router.push(redirectParam);
      } else {
        router.push(getDashboardPath(loggedUser.role));
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Login failed. Please check your credentials.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim()) {
      toast.error('Please enter your account email.');
      return;
    }
    setForgotLoading(true);
    try {
      const { data } = await api.post<{ message: string }>('/api/auth/forgot-password', {
        email: forgotEmail.trim(),
      });
      toast.success(data.message);
      setForgotOpen(false);
      setForgotEmail('');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not process reset request.'));
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="card-surface w-full max-w-md p-7 sm:p-8 shadow-sm">
      <div className="text-center">
        <h1 className="font-display text-2xl font-bold text-[var(--text)]">Sign in to GreenBasket</h1>
        <p className="mt-1.5 text-sm text-[var(--text-muted)]">
          Order fresh groceries or manage your store dashboard.
        </p>
      </div>

      {!forgotOpen ? (
        <>
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[var(--text)]">Email</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="input-field !pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-sm font-medium text-[var(--text)]">Password</label>
                <button
                  type="button"
                  onClick={() => {
                    setForgotEmail(email);
                    setForgotOpen(true);
                  }}
                  className="text-xs font-medium text-[var(--brand)] hover:underline cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="input-field !pl-10 !pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full !py-2.5">
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                'Login'
              )}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3 text-xs text-[var(--text-muted)]">
            <span className="h-px flex-1 bg-[var(--border)]" />
            OR
            <span className="h-px flex-1 bg-[var(--border)]" />
          </div>

          <button
            type="button"
            onClick={() => loginWithGoogle(undefined, redirectParam || '/')}
            className="btn-secondary w-full !py-2.5"
          >
            <FcGoogle className="h-5 w-5" />
            Continue with Google
          </button>

          <p className="mt-6 text-center text-sm text-[var(--text-muted)]">
            New to GreenBasket?{' '}
            <Link href="/register" className="font-semibold text-[var(--brand)] hover:underline">
              Register
            </Link>
          </p>
        </>
      ) : (
        <form onSubmit={handleForgotSubmit} className="mt-6 space-y-4">
          <p className="text-sm text-[var(--text-muted)]">
            Enter the email linked to your account and we&apos;ll prepare password reset instructions.
          </p>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--text)]">Email</label>
            <input
              type="email"
              value={forgotEmail}
              onChange={(e) => setForgotEmail(e.target.value)}
              placeholder="you@example.com"
              className="input-field"
              required
            />
          </div>
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => setForgotOpen(false)}
              className="btn-secondary flex-1"
            >
              Back
            </button>
            <button type="submit" disabled={forgotLoading} className="btn-primary flex-1">
              {forgotLoading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="skeleton h-96 w-full max-w-md rounded-2xl" />}>
      <LoginFormInner />
    </Suspense>
  );
}
