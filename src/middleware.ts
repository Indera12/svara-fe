import { NextRequest, NextResponse } from 'next/server';

// Fast edge check only: redirect signed-out visitors away from /admin so they
// land on the sign-in screen. Real authorization (admin role verification) is
// always enforced server-side in the admin layout, pages and API routes.
const SESSION_COOKIE_NAMES = ['authjs.session-token', '__Secure-authjs.session-token'];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (!pathname.startsWith('/admin') || pathname === '/admin/login') {
    return NextResponse.next();
  }

  const hasSessionCookie = SESSION_COOKIE_NAMES.some((name) => Boolean(req.cookies.get(name)?.value));
  if (!hasSessionCookie) {
    const url = req.nextUrl.clone();
    url.pathname = '/admin/login';
    url.search = '';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin', '/admin/:path*'],
};
