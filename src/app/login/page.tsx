'use client';

import { signIn } from 'next-auth/react';
import { useState } from 'react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setPending(true);
    const result = await signIn('credentials', { email, password, redirect: false });
    if (result?.error) {
      setError('Invalid email or password.');
      setPending(false);
      return;
    }
    window.location.assign('/account');
  };

  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: 'var(--color-bg-light)', padding: 24 }}>
      <form onSubmit={submit} style={{ width: 'min(440px, 100%)', background: 'var(--color-bg-offwhite)', border: '1px solid var(--color-border-accent)', borderRadius: 24, padding: '40px 32px', display: 'grid', gap: 18 }}>
        <h1 style={{ fontFamily: 'var(--font-family-accent)', fontSize: '2rem', margin: 0, color: 'var(--color-text-primary)' }}>Welcome back</h1>
        <p style={{ fontFamily: 'var(--font-family-primary)', color: 'var(--color-text-teal-dark)', margin: 0 }}>Sign in to your Svara account.</p>
        <label style={{ display: 'grid', gap: 6, fontFamily: 'var(--font-family-primary)' }}>
          Email
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} style={{ padding: 12, borderRadius: 12, border: '1px solid var(--color-border-accent)', background: 'var(--color-bg-light)' }} />
        </label>
        <label style={{ display: 'grid', gap: 6, fontFamily: 'var(--font-family-primary)' }}>
          Password
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} style={{ padding: 12, borderRadius: 12, border: '1px solid var(--color-border-accent)', background: 'var(--color-bg-light)' }} />
        </label>
        {error ? <p style={{ color: '#8a2b2b', fontFamily: 'var(--font-family-primary)', margin: 0 }}>{error}</p> : null}
        <button type="submit" disabled={pending} style={{ padding: 14, borderRadius: '999px', border: 'none', background: 'var(--color-primary)', color: 'var(--color-bg-offwhite)', fontFamily: 'var(--font-family-primary)', letterSpacing: '0.12em', textTransform: 'uppercase', cursor: pending ? 'not-allowed' : 'pointer' }}>
          {pending ? 'Signing in…' : 'Sign in'}
        </button>
        <p style={{ fontFamily: 'var(--font-family-primary)', fontSize: '0.85rem', color: 'var(--color-text-teal-dark)', margin: 0 }}>
          Admins should use <a href="/admin/login" style={{ color: 'var(--color-primary)' }}>the admin sign-in</a>.
        </p>
      </form>
    </main>
  );
}
