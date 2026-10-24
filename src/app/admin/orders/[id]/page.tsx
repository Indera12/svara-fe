import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth/require-admin';
import { getOrderByIdForAdmin } from '@/lib/services/orders';
import { formatINR } from '@/lib/utils/format';
import AdminOrderActions from '@/components/AdminOrderActions';

export const metadata = {
  title: 'Order details',
};

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const order = await getOrderByIdForAdmin(id);
  if (!order) {
    notFound();
  }

  return (
    <div style={{ display: 'grid', gap: 24, maxWidth: 1000 }}>
      <h1 style={{ fontFamily: 'var(--font-family-accent)', fontSize: '2.4rem', margin: 0, color: 'var(--color-text-light)' }}>Order {order.orderNumber}</h1>
      <div style={{ border: '1px solid var(--color-border-accent)', borderRadius: 16, padding: 24, background: 'var(--color-bg-light)', display: 'grid', gap: 14 }}>
        <div style={{ fontFamily: 'var(--font-family-primary)' }}>Customer: {order.customerName ?? order.email}</div>
        <div style={{ fontFamily: 'var(--font-family-primary)' }}>Email: {order.email}</div>
        <div style={{ fontFamily: 'var(--font-family-primary)' }}>Status: {order.status}</div>
        <div style={{ fontFamily: 'var(--font-family-primary)' }}>Payment: {order.paymentStatus}</div>
        <div style={{ fontFamily: 'var(--font-family-primary)' }}>Total: {formatINR(order.total)}</div>
        <AdminOrderActions orderId={order.id} status={order.status} paymentStatus={order.paymentStatus} paymentReference={order.paymentReference} />
      </div>

      <section style={{ border: '1px solid var(--color-border-accent)', borderRadius: 16, padding: 24, background: 'var(--color-bg-light)' }}>
        <h2 style={{ fontFamily: 'var(--font-family-accent)', fontSize: '1.5rem', marginTop: 0 }}>Items</h2>
        {order.items.map((item) => (
          <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, borderBottom: '1px solid var(--color-border-accent)', padding: '10px 0' }}>
            <div style={{ fontFamily: 'var(--font-family-primary)' }}>
              {item.productName} × {item.qty}
            </div>
            <div style={{ fontFamily: 'var(--font-family-primary)' }}>{formatINR(item.unitPrice.toNumber() * item.qty)}</div>
          </div>
        ))}
      </section>
    </div>
  );
}
