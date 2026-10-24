import { requireAdmin } from '@/lib/auth/require-admin';
import { getOrdersForAdmin } from '@/lib/services/orders';
import { formatINR } from '@/lib/utils/format';
import Link from 'next/link';

export const metadata = {
  title: 'Orders',
};

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<{ status?: string; paymentStatus?: string; q?: string }> }) {
  const { status, paymentStatus, q } = await searchParams;
  await requireAdmin();
  const orders = await getOrdersForAdmin({ status, paymentStatus, query: q, take: 100 });

  return (
    <div style={{ display: 'grid', gap: 24, maxWidth: 1200 }}>
      <h1 style={{ fontFamily: 'var(--font-family-accent)', fontSize: '2.4rem', margin: 0, color: 'var(--color-text-light)' }}>Orders</h1>
      <form method="get" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontFamily: 'var(--font-family-primary)' }}>
        <input name="q" defaultValue={q ?? ''} placeholder="Search order #, email or customer" style={{ padding: 10, borderRadius: 10, border: '1px solid var(--color-border-accent)', background: 'var(--color-bg-light)', minWidth: 260 }} />
        <select name="status" defaultValue={status ?? ''} style={{ padding: 10, borderRadius: 10, border: '1px solid var(--color-border-accent)', background: 'var(--color-bg-light)' }}>

          <option value="">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="PROCESSING">Processing</option>
          <option value="SHIPPED">Shipped</option>
          <option value="DELIVERED">Delivered</option>
          <option value="CANCELLED">Cancelled</option>
          <option value="REFUNDED">Refunded</option>
        </select>
        <select name="paymentStatus" defaultValue={paymentStatus ?? ''} style={{ padding: 10, borderRadius: 10, border: '1px solid var(--color-border-accent)', background: 'var(--color-bg-light)' }}>
          <option value="">All payment statuses</option>
          <option value="UNPAID">Unpaid</option>
          <option value="PENDING">Pending</option>
          <option value="PAID">Paid</option>
          <option value="FAILED">Failed</option>
          <option value="REFUNDED">Refunded</option>
        </select>
        <button type="submit" style={{ padding: '10px 18px', borderRadius: 10, border: 'none', background: 'var(--color-primary)', color: 'var(--color-bg-offwhite)', fontFamily: 'var(--font-family-primary)' }}>Filter</button>
      </form>
      <div style={{ display: 'grid', gap: 12 }}>
        {orders.map((order) => (
          <Link key={order.id} href={`/admin/orders/${order.id}`} style={{ border: '1px solid var(--color-border-accent)', borderRadius: 14, padding: 16, background: 'var(--color-bg-light)', textDecoration: 'none', display: 'grid', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
              <div style={{ fontFamily: 'var(--font-family-primary)', fontWeight: 600 }}>{order.orderNumber}</div>
              <div style={{ fontFamily: 'var(--font-family-primary)', color: 'var(--color-text-teal-dark)' }}>{new Date(order.createdAt).toLocaleString()}</div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
              <div style={{ fontFamily: 'var(--font-family-primary)', color: 'var(--color-text-teal-dark)' }}>{order.email}</div>
              <div style={{ fontFamily: 'var(--font-family-primary)' }}>Status: {order.status} · Payment: {order.paymentStatus}</div>
              <div style={{ fontFamily: 'var(--font-family-primary)', fontWeight: 600 }}>{formatINR(order.total)}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
