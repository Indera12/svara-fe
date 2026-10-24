import type { NextRequest } from 'next/server';

type RateLimitOptions = {
  windowMs: number;
  max: number;
};

const hits = new Map<string, { count: number; resetAt: number }>();

/**
 * Lightweight in-memory sliding-window rate limiter.
 * Suitable for single-instance deployments; move to a shared store
 * (e.g. Vercel Upstash / Redis) when running multiple instances.
 */
export const rateLimit = (key: string, { windowMs, max }: RateLimitOptions) => {
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || entry.resetAt < now) {
    hits.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: max - 1, retryAfterSeconds: 0 };
  }
  if (entry.count >= max) {
    return { allowed: false, remaining: 0, retryAfterSeconds: Math.ceil((entry.resetAt - now) / 1000) };
  }
  entry.count += 1;
  return { allowed: true, remaining: max - entry.count, retryAfterSeconds: 0 };
};

export const getClientIp = (req: NextRequest): string => {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return req.headers.get('x-real-ip') ?? 'unknown';
};
