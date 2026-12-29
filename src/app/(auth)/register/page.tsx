'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Check, Eye, EyeOff, Image as ImageIcon, Loader2, Lock, Mail, Store, User } from 'lucide-react';
import { FcGoogle } from 'react-icons/fc';
import { useAuth } from '@/context/AuthContext';
import { extractErrorMessage, validatePassword } from '@/lib/utils';

export default function RegisterPage() {
  const router = useRouter();
  const { register, loginWithGoogle } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [photoURL, setPhotoURL] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'customer' | 'store_manager'>('customer');
  const [storeName, setStoreName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const hasMinLen = password.length >= 6;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const pwdErr = validatePassword(password);
    if (pwdErr) {
      setPasswordError(pwdErr);
      toast.error(pwdErr);
      return;
    }
    setPasswordError(null);

    setSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        photoURL: photoURL.trim(),
        role,
        storeName: role === 'store_manager' ? storeName.trim() : undefined,
      });
      toast.success('Account created! Please sign in with your new credentials.');
      router.push('/login');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Registration failed. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card-surface w-full max-w-md p-7 sm:p-8 shadow-sm">
      <div className="text-center">
        <h1 className="font-display text-2xl font-bold text-[var(--text)]">Create your account</h1>
        <p className="mt-1.5 text-sm text-[var(--text-muted)]">
          Join GreenBasket as a shopper or local grocery store manager.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[var(--text)]">Full Name</label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Tanvir Ahmed"
              className="input-field !pl-10"
              required
            />
          </div>
        </div>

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
          <label className="mb-1.5 block text-sm font-medium text-[var(--text)]">Photo URL</label>
          <div className="relative">
            <ImageIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="url"
              value={photoURL}
              onChange={(e) => setPhotoURL(e.target.value)}
              placeholder="https://example.com/photo.jpg"
              className="input-field !pl-10"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-[var(--text)]">Account Role</label>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setRole('customer')}
              className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition cursor-pointer ${
                role === 'customer'
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--brand)]'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:border-[var(--accent)]'
              }`}
            >
              Normal User
            </button>
            <button
              type="button"
              onClick={() => setRole('store_manager')}
              className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition cursor-pointer ${
                role === 'store_manager'
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--brand)]'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:border-[var(--accent)]'
              }`}
            >
              Store Manager
            </button>
          </div>
        </div>

        {role === 'store_manager' && (
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--text)]">
              Store Name <span className="text-xs text-[var(--text-muted)]">(optional)</span>
            </label>
            <div className="relative">
              <Store className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="text"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                placeholder="e.g. Uttara Fresh Corner"
                className="input-field !pl-10"
              />
            </div>
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-sm font-medium text-[var(--text)]">Password</label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (passwordError) setPasswordError(validatePassword(e.target.value));
              }}
              placeholder="Create a strong password"
              className="input-field !pl-10 !pr-10"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] cursor-pointer"
              aria-label="Toggle password visibility"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          <div className="mt-2 space-y-1 text-xs">
            <p className={`flex items-center gap-1.5 ${hasMinLen ? 'text-emerald-600 dark:text-emerald-400' : 'text-[var(--text-muted)]'}`}>
              <Check className="h-3.5 w-3.5" /> At least 6 characters
            </p>
            <p className={`flex items-center gap-1.5 ${hasUpper ? 'text-emerald-600 dark:text-emerald-400' : 'text-[var(--text-muted)]'}`}>
              <Check className="h-3.5 w-3.5" /> One uppercase letter (A-Z)
            </p>
            <p className={`flex items-center gap-1.5 ${hasLower ? 'text-emerald-600 dark:text-emerald-400' : 'text-[var(--text-muted)]'}`}>
              <Check className="h-3.5 w-3.5" /> One lowercase letter (a-z)
            </p>
          </div>

          {passwordError && (
            <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
              {passwordError}
            </p>
          )}
        </div>

        <button type="submit" disabled={submitting} className="btn-primary w-full !py-2.5">
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Creating account...
            </>
          ) : (
            'Register'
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
        onClick={() => loginWithGoogle(role, '/')}
        className="btn-secondary w-full !py-2.5"
      >
        <FcGoogle className="h-5 w-5" />
        Sign up with Google ({role === 'store_manager' ? 'Store Manager' : 'Customer'})
      </button>

      <p className="mt-6 text-center text-sm text-[var(--text-muted)]">
        Already have an account?{' '}
        <Link href="/login" className="font-semibold text-[var(--brand)] hover:underline">
          Login
        </Link>
      </p>
    </div>
  );
}
