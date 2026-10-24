import Link from 'next/link';

export default function NotFound() {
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
      <h2 style={{ fontFamily: 'var(--font-family-accent)', fontSize: '2.5rem' }}>404 — Lost in the collection</h2>
      <p style={{ fontFamily: 'var(--font-family-primary)', maxWidth: '46ch' }}>
        The page you are looking for does not exist or has moved.
      </p>
      <Link
        href="/"
        style={{
          padding: '12px 28px',
          borderRadius: '999px',
          background: 'var(--color-primary)',
          color: 'var(--color-bg-offwhite)',
          fontFamily: 'var(--font-family-primary)',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
        }}
      >
        Return home
      </Link>
    </main>
  );
}
