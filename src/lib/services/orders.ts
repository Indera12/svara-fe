import { prisma } from '@/lib/db/prisma';
import { OrderStatus, PaymentStatus } from '@prisma/client';

export const ORDER_STATUS_FLOW: Record<string, string[]> = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PROCESSING', 'CANCELLED', 'REFUNDED'],
  PROCESSING: ['SHIPPED', 'CANCELLED', 'REFUNDED'],
  SHIPPED: ['DELIVERED', 'CANCELLED', 'REFUNDED'],
  DELIVERED: ['REFUNDED'],
  CANCELLED: [],
  REFUNDED: [],
};

export const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  PROCESSING: 'Processing',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
  REFUNDED: 'Refunded',
};

export const PAYMENT_STATUS_LABELS: Record<string, string> = {
  UNPAID: 'Unpaid',
  PENDING: 'Pending',
  PAID: 'Paid',
  FAILED: 'Failed',
  REFUNDED: 'Refunded',
};

export const PAYMENT_STATUS_TRANSITIONS: Record<string, string[]> = {
  UNPAID: ['PENDING', 'PAID', 'FAILED'],
  PENDING: ['PAID', 'FAILED', 'UNPAID'],
  PAID: ['REFUNDED'],
  FAILED: ['PENDING', 'PAID', 'UNPAID'],
  REFUNDED: [],
};

export type RevenueSummary = {
  grossRevenue: number;
  netRevenue: number;
  refunds: number;
  orderCount: number;
  paidOrderCount: number;
  unpaidOrderCount: number;
};

export const getRevenueSummary = async (from?: Date, to?: Date): Promise<RevenueSummary> => {
  const where: Record<string, unknown> = {
    status: { not: 'CANCELLED' },
  };
  if (from || to) {
    const createdAt: { gte?: Date; lte?: Date } = {};
    if (from) createdAt.gte = from;
    if (to) createdAt.lte = to;
    where.createdAt = createdAt;
  }

  const [aggregates, paidAggregate, unpaidAggregate] = await Promise.all([
    prisma.order.aggregate({
      where,
      _sum: { total: true },
      _count: { _all: true },
    }),
    prisma.order.aggregate({
      where: { ...where, paymentStatus: 'PAID' },
      _sum: { total: true },
      _count: { _all: true },
    }),
    prisma.order.aggregate({
      where: { ...where, paymentStatus: { in: ['UNPAID', 'PENDING', 'FAILED'] } },
      _count: { _all: true },
    }),
  ]);

  const gross = aggregates._sum.total?.toNumber() ?? 0;
  const net = paidAggregate._sum.total?.toNumber() ?? 0;

  return {
    grossRevenue: gross,
    netRevenue: net,
    refunds: 0,
    orderCount: aggregates._count._all,
    paidOrderCount: paidAggregate._count._all,
    unpaidOrderCount: unpaidAggregate._count._all,
  };
};

export const getOrdersForAdmin = async (filters: { status?: string; paymentStatus?: string; query?: string; take?: number; skip?: number }) => {
  const where: Record<string, unknown> = {};
  if (filters.status) where.status = filters.status;
  if (filters.paymentStatus) where.paymentStatus = filters.paymentStatus;
  if (filters.query) {
    where.OR = [
      { orderNumber: { contains: filters.query, mode: 'insensitive' } },
      { email: { contains: filters.query, mode: 'insensitive' } },
      { customerName: { contains: filters.query, mode: 'insensitive' } },
    ];
  }
  return prisma.order.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: filters.take ?? 50,
    skip: filters.skip ?? 0,
    include: { items: true, user: { select: { id: true, name: true, email: true } } },
  });
};

export const getOrderByIdForAdmin = async (id: string) => {
  return prisma.order.findUnique({
    where: { id },
    include: {
      items: { include: { product: { select: { id: true, name: true, slug: true, imageUrl: true } } } },
      user: { select: { id: true, name: true, email: true, role: true } },
    },
  });
};

export const transitionOrderStatus = async (orderId: string, nextStatus: string) => {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new Error('Order not found.');
  const allowed = ORDER_STATUS_FLOW[order.status] ?? [];
  if (!allowed.includes(nextStatus)) {
    throw new Error(`Invalid status transition from ${order.status} to ${nextStatus}.`);
  }
  return prisma.order.update({
    where: { id: orderId },
    data: { status: nextStatus as OrderStatus },
    include: { items: true, user: { select: { id: true, name: true, email: true } } },
  });
};

export const setOrderPaymentStatus = async (orderId: string, paymentStatus: string, paymentReference?: string | null) => {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new Error('Order not found.');
  const allowed = PAYMENT_STATUS_TRANSITIONS[order.paymentStatus] ?? [];
  if (!allowed.includes(paymentStatus)) {
    throw new Error(`Invalid payment status transition from ${order.paymentStatus} to ${paymentStatus}.`);
  }
  return prisma.order.update({
    where: { id: orderId },
    data: { paymentStatus: paymentStatus as PaymentStatus, ...(paymentReference !== undefined ? { paymentReference } : {}) },
    include: { items: true, user: { select: { id: true, name: true, email: true } } },
  });
};

export const getOrdersForCustomer = async (userId: string) => {
  const orders = await prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    include: { items: { include: { product: { select: { id: true, name: true, slug: true, imageUrl: true } } } } },
  });
  return orders;
};

export class StockError extends Error {
  status = 409;
  constructor(message = 'Some items in your cart are no longer available in the requested quantity.') {
    super(message);
    this.name = 'StockError';
  }
}

export class DuplicateOrderError extends Error {
  status = 409;
  constructor(message = 'An order with this idempotency key already exists.') {
    super(message);
    this.name = 'DuplicateOrderError';
  }
}

export type CheckoutLine = { productId: string; qty: number; unitPrice: number };

export type CreateOrderInput = {
  userId?: string | null;
  email: string;
  customerName?: string | null;
  shippingAddress?: Record<string, unknown> | null;
  idempotencyKey?: string | null;
  cartId?: string | null;
  lines: CheckoutLine[];
};

const FLAT_SHIPPING = 0;
const FREE_SHIPPING_THRESHOLD = 0;

export const createOrder = async (input: CreateOrderInput) => {
  if (input.lines.length === 0) {
    throw new Error('Your cart is empty.');
  }
  if (input.idempotencyKey) {
    const existing = await prisma.order.findUnique({ where: { idempotencyKey: input.idempotencyKey } });
    if (existing) throw new DuplicateOrderError();
  }

  const createdOrder = await prisma.$transaction(async (tx) => {
    for (const line of input.lines) {
      const product = await tx.product.findUnique({ where: { id: line.productId } });
      if (!product || product.status !== 'PUBLISHED') {
        throw new StockError('A product in your cart is no longer available.');
      }
      const effectiveQty = line.qty;
      const effectivePrice = line.unitPrice > 0 ? line.unitPrice : product.price.toNumber();
      if (product.stock < effectiveQty) {
        throw new StockError(`Only ${product.stock} left of ${product.name}.`);
      }
      await tx.product.update({
        where: { id: product.id },
        data: { stock: { decrement: effectiveQty } },
      });
    }

    const subtotal = input.lines.reduce((sum, line) => sum + line.unitPrice * line.qty, 0);
    const shipping = subtotal >= FREE_SHIPPING_THRESHOLD && FREE_SHIPPING_THRESHOLD > 0 ? 0 : FLAT_SHIPPING;
    const total = subtotal + shipping;

    const orderNumber = `SVR-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

    const order = await tx.order.create({
      data: {
        orderNumber,
        userId: input.userId ?? null,
        email: input.email,
        customerName: input.customerName ?? null,
        subtotal,
        shipping,
        total,
        currency: 'INR',
        status: OrderStatus.PENDING,
        paymentStatus: PaymentStatus.UNPAID,
        shippingAddress: (input.shippingAddress ?? undefined) as any,
        idempotencyKey: input.idempotencyKey ?? null,
        items: {
          create: await Promise.all(
            input.lines.map(async (line) => {
              const product = await tx.product.findUnique({ where: { id: line.productId } });
              const unitPrice = line.unitPrice > 0 ? line.unitPrice : (product?.price.toNumber() ?? line.unitPrice);
              return {
                productId: line.productId,
                productName: product?.name ?? 'Svara piece',
                variantLabel: null,
                qty: line.qty,
                unitPrice,
                total: unitPrice * line.qty,
              };
            })
          ),
        },
      },
      include: { items: true, user: { select: { id: true, name: true, email: true } } },
    });

    if (input.cartId) {
      await tx.cartItem.deleteMany({ where: { cartId: input.cartId } });
    }

    return order;
  });

  return createdOrder;
};
