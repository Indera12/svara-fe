import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db/prisma';
import type { AdminUserSession } from '@/types';

export class AuthorizationError extends Error {
  status: number;
  constructor(message = 'You are not authorized to perform this action.') {
    super(message);
    this.name = 'AuthorizationError';
    this.status = 403;
  }
}

export const getAdminUser = async (): Promise<AdminUserSession | null> => {
  const session = await auth();
  const user = session?.user;
  if (!user?.id) return null;
  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { id: true, name: true, email: true, role: true },
  });
  if (!dbUser || dbUser.role !== 'ADMIN') return null;
  return { ...dbUser, isAdmin: true };
};

export const requireAdmin = async (): Promise<AdminUserSession> => {
  const session = await auth();
  const user = session?.user;
  if (!user?.id) {
    throw new AuthorizationError('You must be signed in as an administrator to access this resource.');
  }
  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { id: true, name: true, email: true, role: true },
  });
  if (!dbUser || dbUser.role !== 'ADMIN') {
    throw new AuthorizationError('You do not have permission to access this resource.');
  }
  return { ...dbUser, isAdmin: true };
};

export const requireCustomer = async (): Promise<{ id: string; email: string }> => {
  const session = await auth();
  const user = session?.user;
  if (!user?.id) {
    throw new Error('You must be signed in to access this resource.');
  }
  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { id: true, email: true, role: true },
  });
  if (!dbUser) throw new Error('User session could not be resolved.');
  return { id: dbUser.id, email: dbUser.email };
};
