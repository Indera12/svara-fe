import 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      name: string | null;
      email: string;
      role: 'CUSTOMER' | 'ADMIN';
    };
  }

  interface User {
    id: string;
    role: 'CUSTOMER' | 'ADMIN';
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string;
    role?: 'CUSTOMER' | 'ADMIN';
  }
}
