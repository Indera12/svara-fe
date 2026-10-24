import { requireAdmin } from '@/lib/auth/require-admin';
import { getProducts } from '@/lib/services/products';
import { formatINR } from '@/lib/utils/format';
import Link from 'next/link';

export const metadata = {
  title: 'Products',
};

export default async function AdminProductsPage() {
  await requireAdmin();
  const products = await getProducts({ status: 'PUBLISHED', take: 100 });

  return (
    <div style={{ display: 'grid', gap: 24, maxWidth: 1200 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <h1 style={{ fontFamily: 'var(--font-family-accent)', fontSize: '2.4rem', margin: 0, color: 'var(--color-text-light)' }}>Products</h1>
        <Link href="/admin/products/new" style={{ padding: '12px 24px', borderRadius: '999px', background: 'var(--color-primary)', color: 'var(--color-bg-offwhite)', fontFamily: 'var(--font-family-primary)', textDecoration: 'none' }}>
          + New product
        </Link>
      </div>
      <div style={{ display: 'grid', gap: 12 }}>
        {products.map((product) => (
          <div key={product.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', border: '1px solid var(--color-border-accent)', borderRadius: 14, padding: 16, background: 'var(--color-bg-light)' }}>
            <div>
              <div style={{ fontFamily: 'var(--font-family-primary)', fontWeight: 600 }}>{product.name}</div>
              <div style={{ fontFamily: 'var(--font-family-primary)', fontSize: '0.85rem', color: 'var(--color-text-teal-dark)' }}>{product.slug}</div>
            </div>
            <div style={{ display: 'flex', gap: 16, alignItems: 'center', fontFamily: 'var(--font-family-primary)' }}>
              <span>{formatINR(product.price.toNumber())}</span>
              <span style={{ color: product.stock > 0 ? 'var(--color-primary)' : '#8a2b2b' }}>Stock: {product.stock}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
