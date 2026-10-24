import { describe, it, expect } from 'vitest';
import { joinSchema, checkoutSchema, emailSchema } from './schemas';

describe('emailSchema', () => {
  it('accepts a valid email', () => {
    expect(emailSchema.safeParse('hello@svara.co').success).toBe(true);
  });
  it('rejects invalid email', () => {
    expect(emailSchema.safeParse('not-an-email').success).toBe(false);
  });
});

describe('joinSchema', () => {
  it('validates a valid payload', () => {
    expect(joinSchema.safeParse({ email: 'hello@svara.co' }).success).toBe(true);
  });
  it('rejects empty email', () => {
    expect(joinSchema.safeParse({ email: '' }).success).toBe(false);
  });
});

describe('checkoutSchema', () => {
  const valid = {
    email: 'hello@svara.co',
    customerName: 'Svara Customer',
    shippingAddress: {
      line1: '12 Main Street',
      city: 'Mumbai',
      state: 'Maharashtra',
      postalCode: '400001',
      country: 'India',
    },
  };
  it('accepts a valid checkout payload', () => {
    expect(checkoutSchema.safeParse(valid).success).toBe(true);
  });
  it('rejects missing address line1', () => {
    const invalid = { ...valid, shippingAddress: { ...valid.shippingAddress, line1: '' } };
    expect(checkoutSchema.safeParse(invalid).success).toBe(false);
  });
});