'use client';

import { useState } from 'react';

type AdminOrderActionsProps = {
  orderId: string;
  status: string;
  paymentStatus: string;
  paymentReference: string | null;
};

export default function AdminOrderActions({ orderId, status: initialStatus, paymentStatus: initialPaymentStatus, paymentReference: initialPaymentReference }: AdminOrderActionsProps) {
  const [status, setStatus] = useState(initialStatus);
  const [paymentStatus, setPaymentStatus] = useState(initialPaymentStatus);
  const [paymentReference, setPaymentReference] = useState(initialPaymentReference ?? '');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const updateStatus = async () => {
    setPending(true);
    setError(null);
    const res = await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (!res.ok) setError(data?.error ?? 'Unable to update order status.');
    setPending(false);
  };

  const updatePayment = async () => {
    setPending(true);
    setError(null);
    const res = await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paymentStatus, paymentReference: paymentReference || null }),
    });
    const data = await res.json();
    if (!res.ok) setError(data?.error ?? 'Unable to update payment status.');
    setPending(false);
  };

  return (
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
      <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ padding: 10, borderRadius: 10, border: '1px solid var(--color-border-accent)', background: 'var(--color-bg-light)' }}>
        {['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED'].map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
      <button type="button" onClick={updateStatus} disabled={pending} style={{ padding: '10px 18px', borderRadius: 10, border: 'none', background: 'var(--color-primary)', color: 'var(--color-bg-offwhite)', fontFamily: 'var(--font-family-primary)', cursor: pending ? 'not-allowed' : 'pointer' }}>
        Update status
      </button>
      <select value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value)} style={{ padding: 10, borderRadius: 10, border: '1px solid var(--color-border-accent)', background: 'var(--color-bg-light)' }}>
        {['UNPAID', 'PENDING', 'PAID', 'FAILED', 'REFUNDED'].map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
      <input value={paymentReference} onChange={(e) => setPaymentReference(e.target.value)} placeholder="Payment ref (optional)" style={{ padding: 10, borderRadius: 10, border: '1px solid var(--color-border-accent)', background: 'var(--color-bg-light)' }} />
      <button type="button" onClick={updatePayment} disabled={pending} style={{ padding: '10px 18px', borderRadius: 10, border: '1px solid var(--color-border-accent)', background: 'var(--color-bg-light)', color: 'var(--color-text-teal-dark)', fontFamily: 'var(--font-family-primary)', cursor: pending ? 'not-allowed' : 'pointer' }}>
        Update payment
      </button>
      {error ? <span style={{ color: '#8a2b2b', fontFamily: 'var(--font-family-primary)' }}>{error}</span> : null}
    </div>
  );
}
