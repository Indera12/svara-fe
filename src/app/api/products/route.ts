import { NextRequest, NextResponse } from 'next/server';
import { getProducts } from '@/lib/services/products';
import { requireAdmin } from '@/lib/auth/require-admin';
import { productCreateSchema } from '@/lib/validations/schemas';
import { prisma } from '@/lib/db/prisma';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category') ?? undefined;
  const status = searchParams.get('status') ?? 'PUBLISHED';
  const take = Number(searchParams.get('take') ?? 50);

  const products = await getProducts({ status, category, take: Number.isFinite(take) ? take : 50 });
  return NextResponse.json({ products });
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const body = await req.json();
    const parsed = productCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid product data.' }, { status: 400 });
    }
    const data = parsed.data;
    const product = await prisma.product.create({
      data: {
        name: data.name,
        slug: data.slug,
        description: data.description ?? null,
        category: data.category ?? null,
        price: data.price,
        salePrice: data.salePrice ?? null,
        imageUrl: data.imageUrl ?? null,
        stock: data.stock ?? 0,
        status: data.status,
      },
    });
    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && (error as { status?: number }).status === 403) {
      return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });
    }
    console.error('[api/products] create failed', { error: error instanceof Error ? error.message : 'unknown' });
    return NextResponse.json({ ok: false, error: 'Unable to create product.' }, { status: 500 });
  }
}
