'use client';

export const dynamic = 'force-dynamic';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { formatINR } from '@/lib/utils/format';
import { useAuth } from '@/features/auth/useAuth';

type CheckoutLine = { productId: string; qty: number; unitPrice: number; name: string; imageUrl: string | null };

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session, status } = useAuth();
  const [lines, setLines] = useState<CheckoutLine[]>([]);
  const [email, setEmail] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);

  const loadCart = useCallback(async () => {
    const res = await fetch('/api/cart', { cache: 'no-store' });
    const data = await res.json();
    const items = Array.isArray(data?.items) ? data.items : [];
    const mapped: CheckoutLine[] = items.map((item: { product: { id: string; name: string; price: number; imageUrl: string | null } } & { id: string; qty: number; unitPrice: number }) => ({
      productId: item.product.id,
      qty: item.qty,
      unitPrice: item.unitPrice,
      name: item.product.name,
      imageUrl: item.product.imageUrl,
    }));
    setLines(mapped);
  }, []);

  useEffect(() => {
    void loadCart();
  }, [loadCart]);

  useEffect(() => {
    if (session?.user?.email) {
      setEmail(session.user.email);
      setCustomerName((prev) => prev || session.user?.name || '');
    }
  }, [session]);

  const subtotal = lines.reduce((sum, line) => sum + line.unitPrice * line.qty, 0);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          customerName: customerName || null,
          shippingAddress: { fullName: customerName || undefined, line1, line2: line2 || undefined, city, state, postalCode, country, phone: phone || undefined },
          idempotencyKey: `svara-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
          lines: lines.map((line) => ({ productId: line.productId, qty: line.qty })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error ?? 'Unable to complete your order.');
        return;
      }
      setOrderNumber(data?.order?.orderNumber ?? null);
      await loadCart();
    } catch {
      setError('Unable to complete your order.');
    } finally {
      setBusy(false);
    }
  };

  if (orderNumber) {
    return (
      <main style={{ minHeight: '70vh', padding: '160px 24px 80px', background: 'var(--color-bg-light)', textAlign: 'center' }}>
        <h1 style={{ fontFamily: 'var(--font-family-accent)', fontSize: '2.5rem' }}>Thank you — your order is reserved</h1>
        <p style={{ fontFamily: 'var(--font-family-primary)', maxWidth: '52ch', margin: '0 auto 24px' }}>
          Order <strong>{orderNumber}</strong> has been recorded. Payment is currently pending confirmation by the Svara team — this order was not marked as paid.
        </p>
        <button type="button" onClick={() => router.push('/shop')} style={{ padding: '14px 30px', borderRadius: '999px', background: 'var(--color-primary)', color: 'var(--color-bg-offwhite)', fontFamily: 'var(--font-family-primary)' }}>
          Continue shopping
        </button>
      </main>
    );
  }

  if (lines.length === 0) {
    return (
      <main style={{ minHeight: '70vh', padding: '160px 24px 80px', background: 'var(--color-bg-light)', textAlign: 'center' }}>
        <h1 style={{ fontFamily: 'var(--font-family-accent)', fontSize: '2.5rem' }}>Your cart is empty</h1>
        <p style={{ fontFamily: 'var(--font-family-primary)' }}>Add a look to your bag before checking out.</p>
        <button type="button" onClick={() => router.push('/shop')} style={{ padding: '14px 30px', borderRadius: '999px', background: 'var(--color-primary)', color: 'var(--color-bg-offwhite)', fontFamily: 'var(--font-family-primary)' }}>
          Browse the collection
        </button>
      </main>
    );
  }

  return (
    <main style={{ minHeight: '70vh', background: 'var(--color-bg-light)', padding: '140px 24px 90px' }}>
      <div style={{ maxWidth: 880, margin: '0 auto', display: 'grid', gap: 40, gridTemplateColumns: '1fr' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-family-accent)', fontSize: '2.5rem', margin: 0 }}>Checkout</h1>
          <p style={{ fontFamily: 'var(--font-family-primary)' }}>Complete the details below to reserve your look. You will be asked for shipping information only.</p>
        </div>
        <form onSubmit={submit} style={{ display: 'grid', gap: 24 }}>
          {lines.map((line) => (
            <div key={line.productId} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, borderBottom: '1px solid var(--color-border-accent)', paddingBottom: 12 }}>
              <span style={{ fontFamily: 'var(--font-family-primary)' }}>
                {line.name} × {line.qty}
              </span>
              <span style={{ fontFamily: 'var(--font-family-primary)', fontWeight: 600 }}>{formatINR(line.unitPrice * line.qty)}</span>
            </div>
          ))}
          <div style={{ fontFamily: 'var(--font-family-primary)', fontSize: '1.3rem', fontWeight: 600 }}>
            Order total — {formatINR(subtotal)}
          </div>
          <div style={{ display: 'grid', gap: 16, gridTemplateColumns: '1fr' }}>
            <label style={{ display: 'grid', gap: 6, fontFamily: 'var(--font-family-primary)' }}>
              Email
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required style={{ padding: 12, borderRadius: 12, border: '1px solid var(--color-border-accent)', background: 'var(--color-bg-offwhite)' }} />
            </label>
            <label style={{ display: 'grid', gap: 6, fontFamily: 'var(--font-family-primary)' }}>
              Full name
              <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} type="text" style={{ padding: 12, borderRadius: 12, border: '1px solid var(--color-border-accent)', background: 'var(--color-bg-offwhite)' }} />
            </label>
            <label style={{ display: 'grid', gap: 6, fontFamily: 'var(--font-family-primary)' }}>
              Address line 1
              <input value={line1} onChange={(e) => setLine1(e.target.value)} required style={{ padding: 12, borderRadius: 12, border: '1px solid var(--color-border-accent)', background: 'var(--color-bg-offwhite)' }} />
            </label>
            <label style={{ display: 'grid', gap: 6, fontFamily: 'var(--font-family-primary)' }}>
              Address line 2 (optional)
              <input value={line2} onChange={(e) => setLine2(e.target.value)} style={{ padding: 12, borderRadius: 12, border: '1px solid var(--color-border-accent)', background: 'var(--color-bg-offwhite)' }} />
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <label style={{ display: 'grid', gap: 6, fontFamily: 'var(--font-family-primary)' }}>
                City
                <input value={city} onChange={(e) => setCity(e.target.value)} required style={{ padding: 12, borderRadius: 12, border: '1px solid var(--color-border-accent)', background: 'var(--color-bg-offwhite)' }} />
              </label>
              <label style={{ display: 'grid', gap: 6, fontFamily: 'var(--font-family-primary)' }}>
                State
                <input value={state} onChange={(e) => setState(e.target.value)} required style={{ padding: 12, borderRadius: 12, border: '1px solid var(--color-border-accent)', background: 'var(--color-bg-offwhite)' }} />
              </label>
              <label style={{ display: 'grid', gap: 6, fontFamily: 'var(--font-family-primary)' }}>
                Postal code
                <input value={postalCode} onChange={(e) => setPostalCode(e.target.value)} required style={{ padding: 12, borderRadius: 12, border: '1px solid var(--color-border-accent)', background: 'var(--color-bg-offwhite)' }} />
              </label>
              <label style={{ display: 'grid', gap: 6, fontFamily: 'var(--font-family-primary)' }}>
                Country
                <input value={country} onChange={(e) => setCountry(e.target.value)} required style={{ padding: 12, borderRadius: 12, border: '1px solid var(--color-border-accent)', background: 'var(--color-bg-offwhite)' }} />
              </label>
            </div>
            <label style={{ display: 'grid', gap: 6, fontFamily: 'var(--font-family-primary)' }}>
              Phone (optional)
              <input value={phone} onChange={(e) => setPhone(e.target.value)} style={{ padding: 12, borderRadius: 12, border: '1px solid var(--color-border-accent)', background: 'var(--color-bg-offwhite)' }} />
            </label>
            {error ? <p style={{ color: '#8a2b2b', fontFamily: 'var(--font-family-primary)' }}>{error}</p> : null}
            <button type="submit" disabled={busy} style={{ padding: 16, borderRadius: '999px', border: 'none', background: 'var(--color-primary)', color: 'var(--color-bg-offwhite)', fontFamily: 'var(--font-family-primary)', letterSpacing: '0.12em', textTransform: 'uppercase', cursor: busy ? 'not-allowed' : 'pointer' }}>
              {busy ? 'Placing your order…' : 'Place order'}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
