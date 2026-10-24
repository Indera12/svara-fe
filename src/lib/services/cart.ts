import { prisma } from '@/lib/db/prisma';

export const GUEST_CART_TOKEN_COOKIE = 'svara_cart_token';

export const getCartForUser = async (userId: string) => {
  const cart = await prisma.cart.findFirst({ where: { userId }, orderBy: { updatedAt: 'desc' } });
  if (cart) {
    const items = await prisma.cartItem.findMany({
      where: { cartId: cart.id },
      include: { product: { select: { id: true, name: true, slug: true, price: true, imageUrl: true, status: true } } },
      orderBy: { createdAt: 'asc' },
    });
    return { cart, items };
  }
  return { cart: null, items: [] };
};

export const getOrCreateGuestCart = async (token: string) => {
  let cart = await prisma.cart.findUnique({ where: { token } });
  if (!cart) {
    cart = await prisma.cart.create({ data: { token } });
  }
  const items = await prisma.cartItem.findMany({
    where: { cartId: cart.id },
    include: { product: { select: { id: true, name: true, slug: true, price: true, imageUrl: true, status: true } } },
    orderBy: { createdAt: 'asc' },
  });
  return { cart, items };
};

export const addCartItem = async (input: { cartId?: string; userId?: string; token?: string; productId?: string; slug?: string; qty: number }) => {
  const product = input.productId
    ? await prisma.product.findUnique({ where: { id: input.productId } })
    : input.slug
      ? await prisma.product.findUnique({ where: { slug: input.slug } })
      : null;
  if (!product || product.status !== 'PUBLISHED') {
    throw new Error('This product is not available.');
  }
  const unitPrice = product.price.toNumber();

  const cart = input.cartId
    ? await prisma.cart.findUnique({ where: { id: input.cartId } })
    : input.userId
      ? await prisma.cart.findFirst({ where: { userId: input.userId }, orderBy: { updatedAt: 'desc' } })
      : input.token
        ? await prisma.cart.findUnique({ where: { token: input.token } })
        : null;

  if (!cart) {
    throw new Error('Your cart could not be found.');
  }

  const lineKey = `${product.id}`;
  const existing = await prisma.cartItem.findUnique({ where: { cartId_lineKey: { cartId: cart.id, lineKey } } });

  if (existing) {
    const nextQty = Math.min(existing.qty + input.qty, product.stock);
    const updated = await prisma.cartItem.update({
      where: { id: existing.id },
      data: { qty: nextQty, unitPrice },
    });
    return { cart, items: await prisma.cartItem.findMany({ where: { cartId: cart.id }, include: { product: { select: { id: true, name: true, slug: true, price: true, imageUrl: true, status: true } } } }), updated };
  }

  const item = await prisma.cartItem.create({
    data: { cartId: cart.id, productId: product.id, lineKey, qty: input.qty, unitPrice },
  });
  const items = await prisma.cartItem.findMany({ where: { cartId: cart.id }, include: { product: { select: { id: true, name: true, slug: true, price: true, imageUrl: true, status: true } } } });

  return { cart, items, item };
};

export const updateCartItemQty = async (cartId: string, productId: string, qty: number) => {
  const cart = await prisma.cart.findUnique({ where: { id: cartId } });
  if (!cart) throw new Error('Your cart could not be found.');
  const item = await prisma.cartItem.findUnique({ where: { cartId_lineKey: { cartId, lineKey: `${productId}` } } });
  if (!item) throw new Error('Line item not found.');
  if (qty <= 0) {
    await prisma.cartItem.delete({ where: { id: item.id } });
    const items = await prisma.cartItem.findMany({ where: { cartId }, include: { product: { select: { id: true, name: true, slug: true, price: true, imageUrl: true, status: true } } } });
    return { cart, items, deleted: true };
  }
  const product = await prisma.product.findUnique({ where: { id: productId } });
  const nextQty = Math.min(qty, product?.stock ?? qty);
  const updated = await prisma.cartItem.update({ where: { id: item.id }, data: { qty: nextQty, unitPrice: product?.price.toNumber() ?? item.unitPrice } });
  const items = await prisma.cartItem.findMany({ where: { cartId }, include: { product: { select: { id: true, name: true, slug: true, price: true, imageUrl: true, status: true } } } });
  return { cart, items, updated };
};

export const clearCart = async (cartId: string) => {
  const deleted = await prisma.cartItem.deleteMany({ where: { cartId } });
  const cart = await prisma.cart.findUnique({ where: { id: cartId } });
  const items = await prisma.cartItem.findMany({ where: { cartId }, include: { product: { select: { id: true, name: true, slug: true, price: true, imageUrl: true, status: true } } } });
  return { cart, items, deleted: deleted.count };
};
