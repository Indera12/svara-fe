import { NextRequest, NextResponse } from 'next/server';
import { recordVisit, getVisitSeries, getVisitTotals } from '@/lib/services/analytics';
import { rateLimit, getClientIp } from '@/lib/rate-limit';
import { requireAdmin } from '@/lib/auth/require-admin';

const ANALYTICS_RATE_LIMIT = { windowMs: 60 * 1000, max: 60 };

const SESSION_COOKIE = 'svara_session_id';

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const result = rateLimit(`svara:analytics:${ip}`, ANALYTICS_RATE_LIMIT);
    if (!result.allowed) {
      return NextResponse.json({ ok: false }, { status: 429 });
    }
    const body = await req.json();
    const path = String(body?.path ?? '/');
    const referrer = body?.referrer ? String(body.referrer) : undefined;
    const userAgent = body?.userAgent ? String(body.userAgent) : undefined;
    const sessionId = req.cookies.get(SESSION_COOKIE)?.value ?? `sess_${Math.random().toString(36).slice(2, 12)}`;

    const since = new Date(Date.now() - 30 * 1000);

    // Lightweight dedupe: ignore repeat page views for the same session+path within 30s.
    const existing = await import('@/lib/db/prisma').then(({ prisma }) =>
      prisma.visit.findFirst({ where: { sessionId, path, createdAt: { gte: since } }, orderBy: { createdAt: 'desc' } })
    );
    if (!existing) {
      await recordVisit({ sessionId, path, referrer, userAgent });
    }

    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE, sessionId, { path: '/', httpOnly: true, sameSite: 'lax' });
    return response;
  } catch (error) {
    console.error('[api/analytics] failed', { error: error instanceof Error ? error.message : 'unknown' });
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    void admin;
    const { searchParams } = new URL(req.url);
    const period = Number(searchParams.get('period') ?? 30);
    const days = Number.isFinite(period) && period > 0 ? Math.min(period, 365) : 30;
    const series = await getVisitSeries(days);
    const to = new Date();
    const from = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const totals = await getVisitTotals(from, to);
    return NextResponse.json({ series, totals, days });
  } catch (error) {
    const status = (error as { status?: number })?.status ?? 500;
    if (status === 403) return NextResponse.json({ ok: false, error: 'Forbidden' }, { status });
    console.error('[api/analytics] GET failed', { error: error instanceof Error ? error.message : 'unknown' });
    return NextResponse.json({ ok: false, error: 'Unable to load analytics.' }, { status: 500 });
  }
}
