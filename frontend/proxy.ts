import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { routing } from './i18n/routing';

const handleI18nRouting = createMiddleware(routing);

export default function proxy(request: NextRequest) {
  const firstSegment = request.nextUrl.pathname.split('/')[1];
  const isUnsupportedLocale =
    /^[a-z]{2}$/i.test(firstSegment) &&
    !routing.locales.some((locale) => locale === firstSegment.toLowerCase());

  if (isUnsupportedLocale) return NextResponse.next();
  return handleI18nRouting(request);
}

export const config = {
  matcher: '/((?!api(?:/|$)|_next(?:/|$)|_vercel(?:/|$)|.*\\..*).*)',
};
