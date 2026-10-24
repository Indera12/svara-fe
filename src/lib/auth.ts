import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { prisma } from '@/lib/db/prisma';
import bcrypt from 'bcryptjs';
import type { Session } from 'next-auth';
import type { JWT } from 'next-auth/jwt';

export const authOptions = {
  providers: [
    Credentials({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const creds = credentials as { email?: string; password?: string } | undefined;
        const email = creds?.email?.trim().toLowerCase();
        const password = creds?.password ?? '';
        if (!email || !password) return null;

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user?.password) return null;

        const valid = await bcrypt.compare(password, user.password);
        if (!valid) return null;

        // Both CUSTOMER and ADMIN may authenticate; authorization is enforced
        // server-side per route/action. A customer can never self-promote.
        if (user.role !== 'CUSTOMER' && user.role !== 'ADMIN') return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],
  session: {
    strategy: 'jwt' as const,
  },
  pages: {
    signIn: '/admin/login',
  },
  callbacks: {
    async jwt({ token, user }: { token: JWT; user?: { id: string; role: 'CUSTOMER' | 'ADMIN' } }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }: { session: Session; token: JWT }) {
      if (session.user && token.sub) {
        const dbUser = await prisma.user.findUnique({
          where: { id: token.sub },
          select: { id: true, name: true, email: true, role: true },
        });
        session.user.id = dbUser?.id ?? token.sub;
        session.user.role = dbUser?.role ?? 'CUSTOMER';
      }
      return session;
    },
  },
  cookies: {
    sessionToken: {
      options: {
        httpOnly: true,
        sameSite: 'lax' as const,
        path: '/',
        // Secure cookies only over HTTPS in production.
        secure: process.env.NODE_ENV === 'production',
      },
    },
  },
};

export const { handlers, auth, signIn, signOut } = NextAuth(authOptions);

export type AuthSession = Session;
