import { prisma } from '@/lib/db/prisma';
import { getProductBySlug } from '@/lib/services/products';
import { formatINR } from '@/lib/utils/format';
import Link from 'next/link';

export const metadata = {
  title: 'Svara | Product',
};

export const dynamic = 'force-dynamic';

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return (
      <main style={{ minHeight: '60vh', padding: '120px 24px', textAlign: 'center', background: 'var(--color-bg-light)' }}>
        <h1 style={{ fontFamily: 'var(--font-family-accent)', fontSize: '2rem' }}>Product not found</h1>
        <p style={{ fontFamily: 'var(--font-family-primary)' }}>The piece you are looking for is no longer part of the collection.</p>
        <Link href="/shop" style={{ color: 'var(--color-primary)' }}>Back to the shop</Link>
      </main>
    );
  }

  const sale = product.salePrice ? product.salePrice.toNumber() : null;
  const price = sale ?? product.price.toNumber();

  return (
    <main style={{ minHeight: '70vh', background: 'var(--color-bg-light)', padding: '140px 24px 80px' }}>
      <div style={{ maxWidth: 1080, margin: '0 auto', display: 'grid', gap: 48, gridTemplateColumns: '1fr', alignItems: 'start' }} className="product-detail-grid">
        <div
          style={{
            background: 'var(--color-bg-offwhite)',
            borderRadius: 24,
            border: '1px solid var(--color-border-accent)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: 420,
            padding: 40,
          }}
        >
          {product.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.imageUrl} alt={product.name} style={{ maxWidth: '100%', maxHeight: 420, objectFit: 'contain' }} />
          ) : (
            <span style={{ fontFamily: 'var(--font-family-accent)', fontSize: '6rem', color: 'var(--color-accent-gold)' }}>S</span>
          )}
        </div>
        <div style={{ display: 'grid', gap: 20 }}>
          <span style={{ fontFamily: 'var(--font-family-primary)', fontSize: '0.72rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--color-primary)' }}>
            {product.category ?? 'Svara'}
          </span>
          <h1 style={{ fontFamily: 'var(--font-family-accent)', fontWeight: 500, fontSize: 'clamp(2rem, 4vw, 3rem)', margin: 0, color: 'var(--color-text-primary)' }}>
            {product.name}
          </h1>
          <p style={{ fontFamily: 'var(--font-family-primary)', fontStyle: 'italic', fontSize: '1.15rem', color: 'var(--color-text-teal-dark)', margin: 0 }}>
            Curated for the way you wear your voice.
          </p>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
            <span style={{ fontFamily: 'var(--font-family-primary)', fontSize: '1.8rem', color: 'var(--color-text-primary)' }}>{formatINR(price)}</span>
            {sale ? <span style={{ fontFamily: 'var(--font-family-primary)', fontSize: '1.2rem', color: 'var(--color-text-teal-medium)', textDecoration: 'line-through' }}>{formatINR(product.price.toNumber())}</span> : null}
          </div>
          <p style={{ fontFamily: 'var(--font-family-primary)', lineHeight: 1.7, color: 'var(--color-text-primary)', maxWidth: '60ch' }}>
            {product.description ?? `${product.name} from the Svara collection.`}
          </p>
          <p style={{ fontFamily: 'var(--font-family-primary)', fontSize: '0.9rem', color: product.stock > 0 ? 'var(--color-primary)' : 'var(--color-accent-teal-dark)' }}>
            {product.stock > 0 ? `In the collection — ${product.stock} available.` : 'Currently unavailable.'}
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link href="/shop" style={{ padding: '14px 30px', borderRadius: '999px', background: 'var(--color-primary)', color: 'var(--color-bg-offwhite)', fontFamily: 'var(--font-family-primary)', letterSpacing: '0.1em', textTransform: 'uppercase', textDecoration: 'none' }}>
              Continue shopping
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
