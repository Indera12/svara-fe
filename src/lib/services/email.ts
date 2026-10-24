import nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';

let cached: Transporter | null = null;

const getTransporter = (): Transporter | null => {
  if (cached) return cached;
  const host = process.env.SMTP_HOST;
  if (!host) return null;
  cached = nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: Number(process.env.SMTP_PORT ?? 465) === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS ?? '' } : undefined,
  });
  return cached;
};

export type EmailPayload = {
  to: string;
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
};

export const sendEmail = async (payload: EmailPayload): Promise<{ sent: boolean; providerError?: string }> => {
  const transporter = getTransporter();
  if (!transporter) {
    // No SMTP provider configured — log instead of pretending delivery happened.
    console.warn('[email] SMTP is not configured; email was not sent.', { to: payload.to, subject: payload.subject });
    return { sent: false };
  }
  try {
    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM ?? 'Svara <hello@svara.co>',
      to: payload.to,
      subject: payload.subject,
      html: payload.html,
      text: payload.text,
      replyTo: payload.replyTo,
    });
    if (!info?.accepted?.length) {
      console.warn('[email] Provider reported no accepted recipients.', { to: payload.to, subject: payload.subject });
      return { sent: false };
    }
    return { sent: true };
  } catch (error) {
    console.error('[email] Failed to send email', { to: payload.to, subject: payload.subject, error: error instanceof Error ? error.message : 'unknown' });
    return { sent: false, providerError: error instanceof Error ? error.message : 'unknown' };
  }
};
