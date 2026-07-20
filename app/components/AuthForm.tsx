"use client";

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';

type AuthFormProps = {
  mode: 'login' | 'register';
};

export default function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
    const payload = mode === 'login'
      ? { email, password }
      : { name, email, password };

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    setIsSubmitting(false);

    if (!response.ok) {
      setError(data.error ?? 'Request failed.');
      return;
    }

    router.push('/');
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/90 p-8 shadow-2xl">
        <p className="text-sm uppercase tracking-[0.3em] text-sky-400">Booking CRM</p>
        <h1 className="mt-3 text-3xl font-semibold">{mode === 'login' ? 'Sign in' : 'Create account'}</h1>
        <p className="mt-3 text-sm text-slate-300">Secure access with httpOnly cookies and role-based booking management.</p>

        <form className="mt-8 space-y-4" onSubmit={onSubmit}>
          {mode === 'register' && (
            <label className="block text-sm">
              <span className="mb-2 block text-slate-300">Name</span>
              <input value={name} onChange={(event) => setName(event.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none ring-0" placeholder="Your name" required />
            </label>
          )}

          <label className="block text-sm">
            <span className="mb-2 block text-slate-300">Email</span>
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none ring-0" placeholder="you@example.com" required />
          </label>

          <label className="block text-sm">
            <span className="mb-2 block text-slate-300">Password</span>
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none ring-0" placeholder="••••••••" required />
          </label>

          {error && <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">{error}</p>}

          <button type="submit" disabled={isSubmitting} className="w-full rounded-xl bg-sky-500 px-4 py-3 font-medium text-slate-950 transition hover:bg-sky-400 disabled:opacity-60">
            {isSubmitting ? 'Working...' : mode === 'login' ? 'Login' : 'Register'}
          </button>
        </form>

        <p className="mt-6 text-sm text-slate-400">
          {mode === 'login' ? 'No account yet?' : 'Already registered?'}{' '}
          <Link href={mode === 'login' ? '/register' : '/login'} className="font-medium text-sky-400 hover:text-sky-300">
            {mode === 'login' ? 'Create one' : 'Sign in'}
          </Link>
        </p>
      </div>
    </div>
  );
}
