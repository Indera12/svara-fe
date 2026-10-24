import { prisma } from '@/lib/db/prisma';

export const getProducts = async (filters: { status?: string; category?: string; take?: number; skip?: number } = {}) => {
  const where: Record<string, unknown> = {};
  if (filters.status) where.status = filters.status;
  if (filters.category) where.category = filters.category;
  return prisma.product.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: filters.take ?? 50,
    skip: filters.skip ?? 0,
    select: { id: true, name: true, slug: true, description: true, category: true, price: true, salePrice: true, imageUrl: true, stock: true, status: true, createdAt: true, updatedAt: true },
  });
};

export const getProductBySlug = async (slug: string) => {
  return prisma.product.findUnique({ where: { slug } });
};

export const getProductById = async (id: string) => {
  return prisma.product.findUnique({ where: { id } });
};

export const getLowStockProducts = async (threshold = 3) => {
  return prisma.product.findMany({
    where: { status: 'PUBLISHED', stock: { lte: threshold } },
    orderBy: { stock: 'asc' },
    select: { id: true, name: true, slug: true, price: true, stock: true, status: true },
  });
};

export const getPublishedProductsForShop = async (category?: string) => {
  const where: Record<string, unknown> = { status: 'PUBLISHED' };
  if (category) where.category = category;
  return prisma.product.findMany({
    where,
    orderBy: { createdAt: 'asc' },
    select: { id: true, name: true, slug: true, description: true, category: true, price: true, salePrice: true, imageUrl: true, stock: true, status: true, createdAt: true, updatedAt: true },
  });
};

export const getProductForCustomer = async (slug: string) => {
  const product = await prisma.product.findUnique({ where: { slug } });
  if (!product || product.status !== 'PUBLISHED') return null;
  return product;
};
