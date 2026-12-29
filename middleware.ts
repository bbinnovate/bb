import { NextResponse, type NextRequest } from 'next/server';

// Sends signed-out visitors to /login. The panel itself checks the account is an admin.
export function middleware(req: NextRequest) {
  if (req.cookies.get('firebase-auth')?.value) return NextResponse.next();
  const res = NextResponse.redirect(new URL('/login', req.url));
  res.headers.set('Cache-Control', 'private, no-store'); // a cached redirect would stick after signing in
  return res;
}
export const config = { matcher: ['/admin', '/admin/:path*'] };
