import Link from 'next/link';
import { requireAdmin } from '@/lib/auth/require-admin';
import { getRevenueSummary } from '@/lib/services/orders';
import { getOrdersForAdmin } from '@/lib/services/orders';
import { getLowStockProducts } from '@/lib/services/products';
import { getVisitSeries, getVisitTotals } from '@/lib/services/analytics';
import { formatINR } from '@/lib/utils/format';

export const metadata = {
  title: 'Dashboard',
};

export default async function AdminDashboardPage() {
  const admin = await requireAdmin();
  const revenue = await getRevenueSummary();
  const orders = await getOrdersForAdmin({ take: 5 });
  const lowStock = await getLowStockProducts(3);
  const series = await getVisitSeries(30);
  const visitTotals = await getVisitTotals(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), new Date());

  const totalRevenue = revenue.netRevenue;
  const paidOrders = revenue.paidOrderCount;
  const pendingOrders = revenue.unpaidOrderCount;

  const todayKey = new Date().toISOString().slice(0, 10);
  const todayVisits = series.length ? series[series.length - 1].visits : 0;

  return (
    <div style={{ display: 'grid', gap: 32, maxWidth: 1200 }}>
      <div>
        <h1 style={{ fontFamily: 'var(--font-family-accent)', fontSize: '2.4rem', margin: 0, color: 'var(--color-text-light)' }}>Welcome back, {admin.name}</h1>
        <p style={{ fontFamily: 'var(--font-family-primary)', color: 'var(--color-text-teal-medium)' }}>Real business metrics from the Svara database.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
        <MetricCard label="Net revenue (paid orders)" value={formatINR(totalRevenue)} hint="Paid orders only — excludes unpaid and failed payments." />
        <MetricCard label="Orders" value={String(revenue.orderCount)} hint={`${paidOrders} paid · ${pendingOrders} unpaid/failed`} />
        <MetricCard label="Website visits (30 days)" value={String(visitTotals.visits)} hint={`${visitTotals.uniqueSessions} unique sessions`} />
        <MetricCard label="Visits today" value={String(todayVisits)} hint="First-party analytics events." />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
        <section style={{ border: '1px solid var(--color-border-accent)', borderRadius: 16, padding: 24, background: 'var(--color-bg-light)' }}>
          <h2 style={{ fontFamily: 'var(--font-family-accent)', fontSize: '1.5rem', marginTop: 0 }}>Revenue</h2>
          <p style={{ fontFamily: 'var(--font-family-primary)', color: 'var(--color-text-teal-dark)' }}>
            Gross sales from orders that are not cancelled. Realized revenue counts orders with a verified paid payment status.
            Currently recorded: <strong>{formatINR(revenue.grossRevenue)}</strong>.
          </p>
          <p style={{ fontFamily: 'var(--font-family-primary)', color: 'var(--color-text-teal-dark)' }}>
            Net revenue (paid): <strong>{formatINR(revenue.netRevenue)}</strong>.
          </p>
        </section>
        <section style={{ border: '1px solid var(--color-border-accent)', borderRadius: 16, padding: 24, background: 'var(--color-bg-light)' }}>
          <h2 style={{ fontFamily: 'var(--font-family-accent)', fontSize: '1.5rem', marginTop: 0 }}>Inventory alerts</h2>
          {lowStock.length === 0 ? (
            <p style={{ fontFamily: 'var(--font-family-primary)', color: 'var(--color-text-teal-dark)' }}>No low-stock products.</p>
          ) : (
            <ul style={{ margin: 0, paddingLeft: 18, fontFamily: 'var(--font-family-primary)', color: 'var(--color-text-teal-dark)' }}>
              {lowStock.map((p) => (
                <li key={p.id}>
                  {p.name} — {p.stock} left
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section style={{ border: '1px solid var(--color-border-accent)', borderRadius: 16, padding: 24, background: 'var(--color-bg-light)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <h2 style={{ fontFamily: 'var(--font-family-accent)', fontSize: '1.5rem', margin: 0 }}>Recent orders</h2>
          <Link href="/admin/orders" style={{ color: 'var(--color-primary)', fontFamily: 'var(--font-family-primary)' }}>View all orders →</Link>
        </div>
        <div style={{ marginTop: 16, display: 'grid', gap: 12 }}>
          {orders.map((order) => (
            <div key={order.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', borderBottom: '1px solid var(--color-border-accent)', paddingBottom: 12 }}>
              <div>
                <div style={{ fontFamily: 'var(--font-family-primary)', fontWeight: 600 }}>{order.orderNumber}</div>
                <div style={{ fontFamily: 'var(--font-family-primary)', fontSize: '0.85rem', color: 'var(--color-text-teal-dark)' }}>{order.email}</div>
              </div>
              <div style={{ fontFamily: 'var(--font-family-primary)', color: 'var(--color-text-teal-dark)' }}>{formatINR(order.total)}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function MetricCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div style={{ border: '1px solid var(--color-border-accent)', borderRadius: 16, padding: 20, background: 'var(--color-bg-light)' }}>
      <div style={{ fontFamily: 'var(--font-family-primary)', fontSize: '0.72rem', letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--color-primary)' }}>{label}</div>
      <div style={{ fontFamily: 'var(--font-family-accent)', fontSize: '2rem', color: 'var(--color-text-primary)', margin: '8px 0' }}>{value}</div>
      {hint ? <div style={{ fontFamily: 'var(--font-family-primary)', fontSize: '0.8rem', color: 'var(--color-text-teal-dark)' }}>{hint}</div> : null}
    </div>
  );
}
