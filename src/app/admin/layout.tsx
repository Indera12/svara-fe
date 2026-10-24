import Link from 'next/link';
import { requireAdmin } from '@/lib/auth/require-admin';
import { getLowStockProducts } from '@/lib/services/products';
import { getOrdersForAdmin } from '@/lib/services/orders';
import AdminSignOut from '@/components/AdminSignOut';

export const metadata = {
  title: 'Admin',
};

export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const lowStock = await getLowStockProducts(3);
  const recentOrders = await getOrdersForAdmin({ take: 5 });

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--color-bg-dark)' }}>
      <aside
        style={{
          width: 260,
          flexShrink: 0,
          background: 'var(--color-bg-dark)',
          borderRight: '1px solid var(--color-border-accent)',
          padding: '28px 20px',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          position: 'sticky',
          top: 0,
          height: '100vh',
        }}
      >
        <div style={{ fontFamily: "'Holimount', serif", fontSize: '2rem', color: 'var(--color-accent-gold)', marginBottom: 28 }}>Svara</div>
        <nav style={{ display: 'grid', gap: 4 }}>
          <AdminLink href="/admin" label="Dashboard" />
          <AdminLink href="/admin/products" label="Products" />
          <AdminLink href="/admin/orders" label="Orders" />
          <AdminLink href="/admin/analytics" label="Analytics" />
        </nav>
        <div style={{ marginTop: 'auto', display: 'grid', gap: 8 }}>
          <Link href="/" style={{ color: 'var(--color-text-teal-medium)', fontFamily: 'var(--font-family-primary)', fontSize: '0.85rem', textDecoration: 'none' }}>
            ← Back to store
          </Link>
        </div>
      </aside>
      <div style={{ flex: 1, padding: '40px 48px', minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 24 }}>
          <AdminSignOut />
        </div>
        {children}
      </div>
      <span style={{ display: 'none' }}>{admin.id}</span>
    </div>
  );
}

function AdminLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      style={{
        padding: '10px 14px',
        borderRadius: 10,
        color: 'var(--color-text-teal-medium)',
        fontFamily: 'var(--font-family-primary)',
        fontSize: '0.9rem',
        textDecoration: 'none',
        border: '1px solid transparent',
      }}
    >
      {label}
    </Link>
  );
}
