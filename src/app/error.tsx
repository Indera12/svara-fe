'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[app] error', error);
  }, [error]);

  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '20px',
        padding: '40px 24px',
        background: 'var(--color-bg-light)',
        color: 'var(--color-text-primary)',
        textAlign: 'center',
      }}
    >
      <h2 style={{ fontFamily: 'var(--font-family-accent)', fontSize: '2rem' }}>Something went wrong</h2>
      <p style={{ fontFamily: 'var(--font-family-primary)', maxWidth: '46ch' }}>
        The page could not be loaded. Please try again.
      </p>
      <button
        type="button"
        onClick={() => reset()}
        style={{
          padding: '12px 28px',
          borderRadius: '999px',
          border: 'none',
          background: 'var(--color-primary)',
          color: 'var(--color-bg-offwhite)',
          fontFamily: 'var(--font-family-primary)',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          cursor: 'pointer',
        }}
      >
        Try again
      </button>
    </main>
  );
}
