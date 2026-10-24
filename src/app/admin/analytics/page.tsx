import { requireAdmin } from '@/lib/auth/require-admin';
import { getVisitSeries, getVisitTotals } from '@/lib/services/analytics';
import { getRevenueSummary } from '@/lib/services/orders';
import { formatINR } from '@/lib/utils/format';

export const metadata = {
  title: 'Analytics',
};

export default async function AdminAnalyticsPage() {
  await requireAdmin();
  const days = 30;
  const series = await getVisitSeries(days);
  const visitTotals = await getVisitTotals(new Date(Date.now() - days * 24 * 60 * 60 * 1000), new Date());
  const revenue = await getRevenueSummary();

  const maxVisits = Math.max(...series.map((p) => p.visits), 1);

  return (
    <div style={{ display: 'grid', gap: 24, maxWidth: 1000 }}>
      <h1 style={{ fontFamily: 'var(--font-family-accent)', fontSize: '2.4rem', margin: 0, color: 'var(--color-text-light)' }}>Analytics</h1>

      <section style={{ border: '1px solid var(--color-border-accent)', borderRadius: 16, padding: 24, background: 'var(--color-bg-light)' }}>
        <h2 style={{ fontFamily: 'var(--font-family-accent)', fontSize: '1.5rem', marginTop: 0 }}>Website visits — last {days} days</h2>
        <p style={{ fontFamily: 'var(--font-family-primary)', color: 'var(--color-text-teal-dark)' }}>First-party page-view events recorded by the store. Unique sessions counted per browser session.</p>
        <div style={{ display: 'grid', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 140, borderBottom: '1px solid var(--color-border-accent)', paddingBottom: 0 }}>
            {series.map((point) => (
              <div
                key={point.date}
                title={`${point.date} — ${point.visits} visits · ${point.uniqueSessions} unique sessions`}
                style={{
                  flex: 1,
                  height: `${Math.max(2, (point.visits / maxVisits) * 100)}%`,
                  background: 'var(--color-primary)',
                  borderRadius: '2px 2px 0 0',
                  minWidth: 3,
                }}
              />
            ))}
          </div>
        </div>
        <div style={{ fontFamily: 'var(--font-family-primary)', marginTop: 12, color: 'var(--color-text-teal-dark)' }}>
          Total visits: <strong>{visitTotals.visits}</strong> · Unique sessions: <strong>{visitTotals.uniqueSessions}</strong>
        </div>
      </section>

      <section style={{ border: '1px solid var(--color-border-accent)', borderRadius: 16, padding: 24, background: 'var(--color-bg-light)' }}>
        <h2 style={{ fontFamily: 'var(--font-family-accent)', fontSize: '1.5rem', marginTop: 0 }}>Revenue</h2>
        <p style={{ fontFamily: 'var(--font-family-primary)', color: 'var(--color-text-teal-dark)' }}>
          Net realized revenue (paid orders): <strong>{formatINR(revenue.netRevenue)}</strong>. Gross (non-cancelled): <strong>{formatINR(revenue.grossRevenue)}</strong>.
        </p>
      </section>
    </div>
  );
}
