import type { APIRoute } from 'astro';
export const GET: APIRoute = ({ site }) =>
  new Response(
    'User-agent: *\n' +
      (__INDEXABLE__ && site ? 'Allow: /\nSitemap: ' + new URL('/sitemap.xml', site) : 'Disallow: /') +
      '\n',
    { headers: { 'Content-Type': 'text/plain' } },
  );
