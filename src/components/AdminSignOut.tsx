'use client';

import { useRouter } from 'next/navigation';
import { signOut } from 'next-auth/react';

export default function AdminSignOut() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={async () => {
        await signOut({ redirectTo: '/' });
        router.push('/');
      }}
      style={{ padding: '10px 18px', borderRadius: 10, border: '1px solid var(--color-border-accent)', background: 'transparent', color: 'var(--color-text-teal-medium)', fontFamily: 'var(--font-family-primary)', cursor: 'pointer' }}
    >
      Sign out
    </button>
  );
}
