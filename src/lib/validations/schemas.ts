import { z } from 'zod';

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email('Please enter a valid email address.')
  .max(254, 'Email address is too long.');

export const joinSchema = z.object({
  email: emailSchema,
});

export const productCreateSchema = z.object({
  name: z.string().trim().min(2, 'Product name must be at least 2 characters.').max(120),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug may only contain lowercase letters, numbers and hyphens.').max(140),
  description: z.string().trim().max(4000).optional().nullable(),
  category: z.string().trim().max(60).optional().nullable(),
  price: z.coerce.number().positive({ message: 'Price must be greater than zero.' }).max(1_000_000, 'Price is unrealistically high.'),
  salePrice: z.coerce.number().positive().nullable().optional(),
  imageUrl: z.string().trim().url().max(2048).optional().nullable(),
  stock: z.coerce.number().int().min(0).max(1_000_000).default(0),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).default('DRAFT'),
});

export const productUpdateSchema = productCreateSchema.partial().omit({ slug: true }).refine(
  (value) => Object.values(value).some((v) => v !== undefined),
  { message: 'At least one field must be provided.' }
);

export const orderItemSchema = z.object({
  productId: z.string().min(1, 'Product id is required.'),
  qty: z.coerce.number().int().min(1).max(20),
});

export const checkoutSchema = z.object({
  email: emailSchema,
  customerName: z.string().trim().min(2).max(80).optional().nullable(),
  shippingAddress: z
    .object({
      fullName: z.string().trim().min(2).max(80).optional(),
      line1: z.string().trim().min(3).max(120),
      line2: z.string().trim().max(120).optional(),
      city: z.string().trim().min(2).max(80),
      state: z.string().trim().min(2).max(80),
      postalCode: z.string().trim().min(3).max(20),
      country: z.string().trim().min(2).max(60),
      phone: z.string().trim().max(24).optional(),
    })
    .strict(),
  idempotencyKey: z.string().min(8).max(64).optional(),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type ProductInput = z.infer<typeof productCreateSchema>;
