import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { checkoutSchema } from '@/lib/validations/schemas';
import { createOrder, StockError, DuplicateOrderError, getOrdersForCustomer } from '@/lib/services/orders';
import { getCartForUser, getOrCreateGuestCart } from '@/lib/services/cart';
import { GUEST_CART_TOKEN_COOKIE } from '@/lib/services/cart';
import { sendEmail } from '@/lib/services/email';
import { rateLimit, getClientIp } from '@/lib/rate-limit';
import { prisma } from '@/lib/db/prisma';

const CHECKOUT_RATE_LIMIT = { windowMs: 60 * 60 * 1000, max: 5 };

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const result = rateLimit(`svara:checkout:${ip}`, CHECKOUT_RATE_LIMIT);
    if (!result.allowed) {
      return NextResponse.json({ ok: false, error: 'Too many requests. Please try again later.' }, { status: 429 });
    }

    const session = await auth();
    const body = await req.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid checkout information.' }, { status: 400 });
    }
    const data = parsed.data;

    const lines = Array.isArray(body?.lines)
      ? body.lines
          .map((line: { productId?: string; qty?: number }) => ({ productId: String(line?.productId ?? ''), qty: Number(line?.qty ?? 0) }))
          .filter((line: { productId: string; qty: number }) => line.productId && Number.isFinite(line.qty) && line.qty > 0)
      : [];

    if (lines.length === 0) {
      return NextResponse.json({ ok: false, error: 'Your cart is empty.' }, { status: 400 });
    }

    let cartId: string | null = null;
    if (session?.user?.id) {
      const resultCart = await getCartForUser(session.user.id);
      cartId = resultCart.cart?.id ?? null;
    } else {
      const token = req.cookies.get(GUEST_CART_TOKEN_COOKIE)?.value;
      if (token) {
        const guest = await getOrCreateGuestCart(token);
        cartId = guest.cart?.id ?? null;
      }
    }

    const orderLines = await Promise.all(
      lines.map(async (line: { productId: string; qty: number }) => {
        const product = await prisma.product.findUnique({ where: { id: line.productId } });
        const unitPrice = product?.price.toNumber() ?? 0;
        return { productId: line.productId, qty: line.qty, unitPrice };
      })
    );

    const order = await createOrder({
      userId: session?.user?.id ?? null,
      email: data.email,
      customerName: data.customerName ?? null,
      shippingAddress: data.shippingAddress as never,
      idempotencyKey: data.idempotencyKey ?? null,
      cartId,
      lines: orderLines,
    });

    if (cartId) {
      await prisma.cartItem.deleteMany({ where: { cartId } });
    }

    await sendEmail({
      to: order.email,
      subject: `Order ${order.orderNumber} confirmed`,
      html: `<p>Thank you for your Svara order.</p><p>Order number: <strong>${order.orderNumber}</strong></p><p>Total: <strong>${order.total}</strong> ${order.currency}</p><p>We will keep you posted on the fulfilment of your look.</p>`,
      text: `Thank you for your Svara order. Order number: ${order.orderNumber}`,
    });

    if (process.env.ADMIN_EMAIL) {
      await sendEmail({
        to: process.env.ADMIN_EMAIL,
        subject: `New Svara order ${order.orderNumber}`,
        html: `<p>A new Svara order was created.</p><p>Order: <strong>${order.orderNumber}</strong></p><p>Customer: ${order.customerName ?? order.email}</p><p>Total: ${order.total} ${order.currency}</p>`,
        text: `New Svara order ${order.orderNumber}`,
      });
    }

    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    if (error instanceof StockError || error instanceof DuplicateOrderError) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 409 });
    }
    if (error instanceof Error && (error as { status?: number }).status === 400) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
    }
    console.error('[api/orders] checkout failed', { error: error instanceof Error ? error.message : 'unknown' });
    return NextResponse.json({ ok: false, error: 'Unable to create order.' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ orders: [] });
  }
  const orders = await getOrdersForCustomer(session.user.id);
  return NextResponse.json({ orders });
}
