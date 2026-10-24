import { NextRequest, NextResponse } from 'next/server';
import { getProductById } from '@/lib/services/products';
import { requireAdmin } from '@/lib/auth/require-admin';
import { productUpdateSchema } from '@/lib/validations/schemas';
import { prisma } from '@/lib/db/prisma';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) return NextResponse.json({ product: null }, { status: 404 });
  return NextResponse.json({ product });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await requireAdmin();
    const body = await req.json();
    const parsed = productUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid product data.' }, { status: 400 });
    }
    const data = parsed.data;
    const updateData: Record<string, unknown> = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.category !== undefined) updateData.category = data.category;
    if (data.price !== undefined) updateData.price = data.price;
    if (data.salePrice !== undefined) updateData.salePrice = data.salePrice;
    if (data.imageUrl !== undefined) updateData.imageUrl = data.imageUrl;
    if (data.stock !== undefined) updateData.stock = data.stock;
    if (data.status !== undefined) updateData.status = data.status;

    const product = await prisma.product.update({ where: { id }, data: updateData });
    return NextResponse.json({ product });
  } catch (error) {
    if (error instanceof Error && (error as { status?: number }).status === 403) {
      return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });
    }
    console.error('[api/products/[id]] update failed', { error: error instanceof Error ? error.message : 'unknown' });
    return NextResponse.json({ ok: false, error: 'Unable to update product.' }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await requireAdmin();
    const product = await prisma.product.delete({ where: { id } });
    return NextResponse.json({ product });
  } catch (error) {
    if (error instanceof Error && (error as { status?: number }).status === 403) {
      return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });
    }
    console.error('[api/products/[id]] delete failed', { error: error instanceof Error ? error.message : 'unknown' });
    return NextResponse.json({ ok: false, error: 'Unable to delete product.' }, { status: 500 });
  }
}
