import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { requireAdmin } from '@/lib/auth/require-admin';
import { put } from '@vercel/blob';

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    void admin;
    const formData = await req.formData();
    const file = formData.get('file');
    const pathname = formData.get('pathname');
    if (!file || typeof file === 'string') {
      return NextResponse.json({ ok: false, error: 'No file provided.' }, { status: 400 });
    }
    const blob = await put(String(pathname ?? `svara-${Date.now()}`), file as Blob, {
      access: 'public',
      contentType: (file as File).type ?? 'application/octet-stream',
    });
    return NextResponse.json({ url: blob.url });
  } catch (error) {
    const status = (error as { status?: number })?.status ?? 500;
    if (status === 403) return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });
    console.error('[api/upload] failed', { error: error instanceof Error ? error.message : 'unknown' });
    return NextResponse.json({ ok: false, error: 'Unable to upload file.' }, { status: 500 });
  }
}
