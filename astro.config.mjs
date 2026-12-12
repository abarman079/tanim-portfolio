import { defineConfig } from 'astro/config';

const site = process.env.SITE_ORIGIN;
if (site && (new URL(site).origin !== site || !site.startsWith('https://'))) {
  throw Error('SITE_ORIGIN must be an HTTPS origin without a trailing slash.');
}
export default defineConfig({
  site,
  output: 'static',
  build: { inlineStylesheets: 'always' },
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  vite: {
    server: {
      fs: {
        deny: [
          '.env',
          '.env.*',
          '*.{crt,pem,pdf,docx}',
          '**/.git/**',
          '**/reference-materials/**',
          '**/private/**',
          '**/docs/**',
          '**/qa/**',
          '**/tmp/**',
        ],
      },
    },
    define: { __INDEXABLE__: JSON.stringify(Boolean(site) && process.env.ALLOW_INDEXING === 'true') },
  },
});
