import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getCartForUser, getOrCreateGuestCart } from '@/lib/services/cart';
import { addCartItem, updateCartItemQty, clearCart } from '@/lib/services/cart';
import { prisma } from '@/lib/db/prisma';
import { GUEST_CART_TOKEN_COOKIE } from '@/lib/services/cart';

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    let cartId: string | undefined;
    let items: Awaited<ReturnType<typeof getCartForUser>>['items'] = [];
    let cart: Awaited<ReturnType<typeof getCartForUser>>['cart'] = null;

    if (session?.user?.id) {
      const result = await getCartForUser(session.user.id);
      cart = result.cart;
      items = result.items;
      cartId = result.cart?.id;
    } else {
      const token = req.cookies.get(GUEST_CART_TOKEN_COOKIE)?.value ?? `guest_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      const result = await getOrCreateGuestCart(token);
      cart = result.cart;
      items = result.items;
      cartId = result.cart?.id;
      const response = NextResponse.json({ cart: cart ? { id: cart.id } : null, items });
      response.cookies.set(GUEST_CART_TOKEN_COOKIE, token, { path: '/', httpOnly: true, sameSite: 'lax' });
      return response;
    }

    return NextResponse.json({ cart: cart ? { id: cart.id } : null, items });
  } catch (error) {
    console.error('[api/cart] GET failed', { error: error instanceof Error ? error.message : 'unknown' });
    return NextResponse.json({ ok: false, error: 'Unable to load cart.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const body = await req.json();
    const productId = String(body?.productId ?? '');
    const slug = body?.slug ? String(body.slug) : '';
    const qty = Number(body?.qty ?? 1);
    if ((!productId && !slug) || !Number.isFinite(qty) || qty < 1) {
      return NextResponse.json({ ok: false, error: 'Invalid product or quantity.' }, { status: 400 });
    }
    const { cart, items, item } = await addCartItem({
      cartId: body?.cartId,
      userId: session?.user?.id ?? undefined,
      token: body?.token,
      productId: productId || undefined,
      slug: slug || undefined,
      qty,
    });
    return NextResponse.json({ cart: cart ? { id: cart.id } : null, items, item });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to add item.';
    const status = (error as { status?: number })?.status ?? 500;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await auth();
    const body = await req.json();
    const cartId = String(body?.cartId ?? '');
    const productId = String(body?.productId ?? '');
    const qty = Number(body?.qty ?? 0);
    if (!cartId || !productId) {
      return NextResponse.json({ ok: false, error: 'Invalid request.' }, { status: 400 });
    }
    const { cart, items, updated, deleted } = await updateCartItemQty(cartId, productId, qty);
    return NextResponse.json({ cart: cart ? { id: cart.id } : null, items, updated, deleted });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to update cart.';
    const status = (error as { status?: number })?.status ?? 500;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await auth();
    const body = await req.json().catch(() => ({}));
    const cartId = String(body?.cartId ?? '');
    const token = String(body?.token ?? '');
    const result = await clearCart(cartId);
    if (result.deleted > 0) return NextResponse.json({ ok: true, ...result });
    if (token) {
      const guest = await getOrCreateGuestCart(token);
      const cleared = await clearCart(guest.cart!.id);
      return NextResponse.json({ ok: true, ...cleared });
    }
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    console.error('[api/cart] DELETE failed', { error: error instanceof Error ? error.message : 'unknown' });
    return NextResponse.json({ ok: false, error: 'Unable to clear cart.' }, { status: 500 });
  }
}
