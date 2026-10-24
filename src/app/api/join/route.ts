import { NextRequest, NextResponse } from 'next/server';
import { joinSchema } from '@/lib/validations/schemas';
import { subscribeToNewsletter } from '@/lib/services/subscribers';
import { sendEmail } from '@/lib/services/email';
import { rateLimit, getClientIp } from '@/lib/rate-limit';

const JOIN_RATE_LIMIT = { windowMs: 60 * 60 * 1000, max: 5 };

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const key = `svara:join:${ip}`;
  const result = rateLimit(key, JOIN_RATE_LIMIT);
  if (!result.allowed) {
    return NextResponse.json({ ok: false, error: 'Too many requests. Please try again later.' }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = joinSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid email address.' }, { status: 400 });
    }

    const { email } = parsed.data;
    const { created } = await subscribeToNewsletter(email);

    // Welcome / confirmation email — sent only from server-side code.
    await sendEmail({
      to: email,
      subject: 'Welcome to the Svara Circle',
      html: `<p>Welcome to the <span style="font-family: Georgia, serif;">Svara</span> Circle.</p><p>Thank you for joining. You will receive curated notes on new pieces, stories behind the craft, and private offers.</p><p style="font-size: 13px;">This is an automated message.</p>`,
      text: 'Welcome to the Svara Circle.',
    });

    return NextResponse.json({ ok: true, created }, { status: 201 });
  } catch (error) {
    console.error('[api/join] failed', { error: error instanceof Error ? error.message : 'unknown' });
    return NextResponse.json({ ok: false, error: 'Unable to process your request right now.' }, { status: 500 });
  }
}
