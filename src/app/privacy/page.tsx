import type { Metadata } from 'next';

export const metadata = {
  title: 'Privacy Policy',
};

export default function PrivacyPage() {
  return (
    <main style={{ minHeight: '70vh', background: 'var(--color-bg-light)', padding: '140px 24px 80px' }}>
      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        <h1 style={{ fontFamily: 'var(--font-family-accent)', fontSize: '2.5rem', margin: 0 }}>Privacy Policy</h1>
        <p style={{ fontFamily: 'var(--font-family-primary)', color: 'var(--color-text-teal-dark)' }}>Last updated: {new Date().toISOString().slice(0, 10)}</p>
        <p style={{ fontFamily: 'var(--font-family-primary)', lineHeight: 1.8 }}>
          This page is a placeholder. The final Svara privacy policy copy is pending from the brand and will be published here.
        </p>
      </div>
    </main>
  );
}
