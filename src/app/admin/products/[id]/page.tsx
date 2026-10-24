import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth/require-admin';
import { getProductById } from '@/lib/services/products';
import { formatINR } from '@/lib/utils/format';

export const metadata = {
  title: 'Edit product',
};

export default async function AdminProductEditPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) {
    notFound();
  }

  return (
    <div style={{ display: 'grid', gap: 24, maxWidth: 720 }}>
      <h1 style={{ fontFamily: 'var(--font-family-accent)', fontSize: '2.4rem', margin: 0, color: 'var(--color-text-light)' }}>Edit product</h1>
      <div style={{ border: '1px solid var(--color-border-accent)', borderRadius: 16, padding: 24, background: 'var(--color-bg-light)', display: 'grid', gap: 14 }}>
        <div style={{ fontFamily: 'var(--font-family-primary)', fontSize: '1.2rem', fontWeight: 600 }}>{product.name}</div>
        <div style={{ fontFamily: 'var(--font-family-primary)' }}>{formatINR(product.price.toNumber())}</div>
        <div style={{ fontFamily: 'var(--font-family-primary)', color: 'var(--color-text-teal-dark)' }}>Stock: {product.stock}</div>
        <Link href="/admin/products" style={{ color: 'var(--color-primary)', fontFamily: 'var(--font-family-primary)', textDecoration: 'none' }}>← Back to products</Link>
      </div>
    </div>
  );
}
