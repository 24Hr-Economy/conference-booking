// src/pages/LoginPage.jsx
// ----------------------------------------------------------------------------
// Admin sign-in page. Uses Supabase Auth + checks the admins table.
// ----------------------------------------------------------------------------
import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Lock, Mail, Loader2, ArrowLeft, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';

import { signIn, getCurrentAdmin } from '../lib/authApi.js';
import { ROOM_NAME } from '../lib/supabaseClient.js';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Where to send them after successful login. Defaults to /admin.
  const redirectTo = location.state?.from?.pathname || '/admin';

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await signIn(email, password);
      // Verify the account is an admin (not just any Supabase user).
      const admin = await getCurrentAdmin();
      if (!admin) {
        toast.error('This account does not have admin access.');
        setSubmitting(false);
        return;
      }
      toast.success(`Welcome, ${admin.display_name || admin.email.split('@')[0]}!`);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const msg = err?.message ?? 'Sign-in failed. Please try again.';
      toast.error(
        /invalid login credentials/i.test(msg)
          ? 'Wrong email or password.'
          : msg
      );
      setSubmitting(false);
    }
  }

  return (
    <div className="grain min-h-screen flex items-center justify-center px-5 py-10 bg-cream-50 dark:bg-ink-900">
      <div className="relative z-[2] w-full max-w-md">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-ink-500 dark:text-ink-400 hover:text-ink-800 dark:hover:text-cream-50 mb-6"
        >
          <ArrowLeft size={14} /> Back to booking
        </Link>

        <div className="card p-7 md:p-9 dark:bg-ink-800 dark:border-ink-700">
          <div className="flex items-center gap-3 mb-7">
            <div className="w-11 h-11 rounded-xl bg-ink-900 dark:bg-cream-50 flex items-center justify-center shrink-0">
              <ShieldCheck className="text-brass-400" size={20} />
            </div>
            <div>
              <h1 className="font-display text-2xl font-semibold text-ink-900 dark:text-cream-50 leading-tight">
                Admin sign-in
              </h1>
              <p className="text-xs text-ink-500 dark:text-ink-400 mt-0.5">
                {ROOM_NAME}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Email</label>
              <div className="relative">
                <Mail
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
                />
                <input
                  type="email"
                  className="input pl-9"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
                />
                <input
                  type="password"
                  className="input pl-9"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full mt-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="animate-spin" size={16} /> Signing in…
                </>
              ) : (
                'Sign in'
              )}
            </button>
          </form>

          <p className="text-xs text-ink-400 dark:text-ink-500 mt-6 leading-relaxed">
            Admin accounts are created by your Supabase project owner. If you
            need access, contact the team that manages this app.
          </p>
        </div>
      </div>
    </div>
  );
}
