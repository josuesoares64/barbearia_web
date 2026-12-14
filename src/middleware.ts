import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // O painel do admin tem login próprio, fora do fluxo das barbearias
  if (pathname.startsWith('/admin')) {
    return NextResponse.next();
  }

  const token = request.cookies.get('barber.token')?.value;

  if (pathname.includes('/dashboard') && !token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/:slug/dashboard/:path*'],
};