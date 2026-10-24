import { prisma } from '@/lib/db/prisma';

export const subscribeToNewsletter = async (email: string) => {
  const existing = await prisma.subscriber.findUnique({ where: { email } });
  if (existing) {
    return { created: false };
  }
  const subscriber = await prisma.subscriber.create({ data: { email } });
  return { created: true, subscriber };
};
