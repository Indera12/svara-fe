import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getOrderByIdForAdmin, setOrderPaymentStatus, transitionOrderStatus } from '@/lib/services/orders';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await auth();
    const isAdmin = session?.user?.role === 'ADMIN';
    const order = await getOrderByIdForAdmin(id);
    if (!order) {
      return NextResponse.json({ order: null }, { status: 404 });
    }
    if (!isAdmin) {
      const user = session?.user;
      if (!user?.id || order.userId !== user.id) {
        return NextResponse.json({ order: null }, { status: 404 });
      }
    }
    return NextResponse.json({ order });
  } catch (error) {
    console.error('[api/orders/[id]] GET failed', { error: error instanceof Error ? error.message : 'unknown' });
    return NextResponse.json({ ok: false, error: 'Unable to load order.' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await auth();
    const isAdmin = session?.user?.role === 'ADMIN';
    if (!isAdmin) {
      return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });
    }
    const body = await req.json();
    const order = await getOrderByIdForAdmin(id);
    if (!order) {
      return NextResponse.json({ order: null }, { status: 404 });
    }
    if (body?.status) {
      const updated = await transitionOrderStatus(order.id, String(body.status));
      return NextResponse.json({ order: updated });
    }
    if (body?.paymentStatus) {
      const updated = await setOrderPaymentStatus(order.id, String(body.paymentStatus), body?.paymentReference ? String(body.paymentReference) : null);
      return NextResponse.json({ order: updated });
    }
    return NextResponse.json({ order });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to update order.';
    const status = (error as { status?: number })?.status ?? 500;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}
