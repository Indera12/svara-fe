export default function Loading() {
  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--color-bg-light)',
      }}
    >
      <span
        style={{
          width: '12px',
          height: '12px',
          borderRadius: '50%',
          background: 'var(--color-primary)',
          animation: 'svara-loading-pulse 1.2s ease-in-out infinite',
        }}
      />
      <style>{`@keyframes svara-loading-pulse { 0%, 100% { opacity: 0.25; transform: scale(0.85); } 50% { opacity: 1; transform: scale(1); } }`}</style>
    </main>
  );
}
