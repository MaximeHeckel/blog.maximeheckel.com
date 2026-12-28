import Negotiator from 'negotiator';
import { type NextRequest, NextResponse } from 'next/server';

export const config = {
  matcher: [
    {
      source: '/posts/:slug([a-z0-9-]+)',
      has: [{ type: 'header', key: 'accept', value: '.*text/markdown.*' }],
    },
  ],
};

export function proxy(request: NextRequest) {
  const accept = request.headers.get('accept') ?? '';
  const preferred = new Negotiator({ headers: { accept } }).mediaType([
    'text/html',
    'text/markdown',
  ]);
  if (preferred !== 'text/markdown') return NextResponse.next();

  // NextURL preserves the article's trailing slash, which would redirect .md/.
  const url = new URL(request.url);
  url.pathname = url.pathname.replace(/\/$/, '') + '.md';
  return NextResponse.rewrite(url);
}
