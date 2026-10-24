'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminProductNewPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState('Dress');
  const [price, setPrice] = useState('');
  const [salePrice, setSalePrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [stock, setStock] = useState('0');
  const [status, setStatus] = useState('DRAFT');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setPending(true);
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, slug, category, price: Number(price), salePrice: salePrice ? Number(salePrice) : null, imageUrl: imageUrl || null, stock: Number(stock), status }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data?.error ?? 'Unable to create product.');
      setPending(false);
      return;
    }
    router.push('/admin/products');
  };

  return (
    <div style={{ maxWidth: 720 }}>
      <h1 style={{ fontFamily: 'var(--font-family-accent)', fontSize: '2.4rem', margin: 0, color: 'var(--color-text-light)' }}>New product</h1>
      <form onSubmit={submit} style={{ display: 'grid', gap: 16, marginTop: 24, background: 'var(--color-bg-light)', border: '1px solid var(--color-border-accent)', borderRadius: 16, padding: 24 }}>
        <label style={{ display: 'grid', gap: 6, fontFamily: 'var(--font-family-primary)' }}>Name
          <input value={name} onChange={(e) => setName(e.target.value)} required style={{ padding: 12, borderRadius: 12, border: '1px solid var(--color-border-accent)', background: 'var(--color-bg-offwhite)' }} />
        </label>
        <label style={{ display: 'grid', gap: 6, fontFamily: 'var(--font-family-primary)' }}>Slug
          <input value={slug} onChange={(e) => setSlug(e.target.value)} required style={{ padding: 12, borderRadius: 12, border: '1px solid var(--color-border-accent)', background: 'var(--color-bg-offwhite)' }} />
        </label>
        <label style={{ display: 'grid', gap: 6, fontFamily: 'var(--font-family-primary)' }}>Category
          <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ padding: 12, borderRadius: 12, border: '1px solid var(--color-border-accent)', background: 'var(--color-bg-offwhite)' }}>
            <option>Dress</option>
            <option>Shoes</option>
            <option>Bag</option>
            <option>Accessories</option>
          </select>
        </label>
        <label style={{ display: 'grid', gap: 6, fontFamily: 'var(--font-family-primary)' }}>Price (INR)
          <input type="number" step="0.01" min="0" required value={price} onChange={(e) => setPrice(e.target.value)} style={{ padding: 12, borderRadius: 12, border: '1px solid var(--color-border-accent)', background: 'var(--color-bg-offwhite)' }} />
        </label>
        <label style={{ display: 'grid', gap: 6, fontFamily: 'var(--font-family-primary)' }}>Sale price (INR, optional)
          <input type="number" step="0.01" min="0" value={salePrice} onChange={(e) => setSalePrice(e.target.value)} style={{ padding: 12, borderRadius: 12, border: '1px solid var(--color-border-accent)', background: 'var(--color-bg-offwhite)' }} />
        </label>
        <label style={{ display: 'grid', gap: 6, fontFamily: 'var(--font-family-primary)' }}>Image URL
          <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} style={{ padding: 12, borderRadius: 12, border: '1px solid var(--color-border-accent)', background: 'var(--color-bg-offwhite)' }} />
        </label>
        <label style={{ display: 'grid', gap: 6, fontFamily: 'var(--font-family-primary)' }}>Stock
          <input type="number" min="0" value={stock} onChange={(e) => setStock(e.target.value)} style={{ padding: 12, borderRadius: 12, border: '1px solid var(--color-border-accent)', background: 'var(--color-bg-offwhite)' }} />
        </label>
        <label style={{ display: 'grid', gap: 6, fontFamily: 'var(--font-family-primary)' }}>Status
          <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ padding: 12, borderRadius: 12, border: '1px solid var(--color-border-accent)', background: 'var(--color-bg-offwhite)' }}>
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </label>
        {error ? <p style={{ color: '#8a2b2b', fontFamily: 'var(--font-family-primary)' }}>{error}</p> : null}
        <div style={{ display: 'flex', gap: 12 }}>
          <button type="submit" disabled={pending} style={{ padding: 14, borderRadius: '999px', border: 'none', background: 'var(--color-primary)', color: 'var(--color-bg-offwhite)', fontFamily: 'var(--font-family-primary)', cursor: pending ? 'not-allowed' : 'pointer' }}>
            {pending ? 'Saving…' : 'Create product'}
          </button>
          <button type="button" onClick={() => router.push('/admin/products')} style={{ padding: 14, borderRadius: '999px', border: '1px solid var(--color-border-accent)', background: 'transparent', color: 'var(--color-text-teal-dark)', fontFamily: 'var(--font-family-primary)', cursor: 'pointer' }}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
