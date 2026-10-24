export type PublicUser = {
  id: string;
  name: string | null;
  email: string;
  role: 'CUSTOMER' | 'ADMIN';
};

export type SessionUser = {
  id: string;
  name: string | null;
  email: string;
  role: 'CUSTOMER' | 'ADMIN';
};

export type AdminUserSession = SessionUser & { isAdmin: true };
