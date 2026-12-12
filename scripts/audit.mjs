import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const output = 'dist';
const files = (await readdir(output, { recursive: true, withFileTypes: true }))
  .filter((f) => f.isFile())
  .map((f) => join(f.parentPath, f.name));
const origin = process.env.SITE_ORIGIN;
const listing = [];
const blocked =
  /reference-materials|content_audit|assessment_compliance|(?:[a-z]:[\\/]+(?:Users|Clients Project|Program Files))|@lsbu\.ac\.uk|BUS_6_PBD|Final Work\.docx|src[\\/]private/i;
for (const file of files) {
  if (blocked.test(file) || /\.(?:pdf|docx?|map|env|log|raw|md)$/i.test(file))
    throw Error('Unexpected file ' + file);
  if (!/\.(?:html|css|js|txt|json|svg|xml)$/.test(file)) continue;
  const data = await readFile(file, 'utf8');
  if (blocked.test(data) || data.includes('data:image/webp;base64,'))
    throw Error('Unexpected private content in ' + file);
  if (file.endsWith('index.html')) {
    const path = file.replaceAll('\\', '/').split('dist/').pop().replace('index.html', '');
    if (origin && process.env.ALLOW_INDEXING === 'true' && data.includes('noindex'))
      throw Error('Unexpected noindex ' + file);
    if ((!origin || process.env.ALLOW_INDEXING !== 'true') && !data.includes('noindex'))
      throw Error('Review should be noindex ' + file);
    listing.push('/' + path);
  }
}
if (origin) {
  const urls = listing
    .sort()
    .map((path) => '<url><loc>' + new URL(path, origin).href + '</loc></url>')
    .join('\n');
  await writeFile(
    'dist/sitemap.xml',
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      urls +
      '\n</urlset>',
  );
}
console.log(
  'Checked',
  files.length,
  'files and',
  listing.length,
  'pages for private paths, document leaks and indexing settings.',
);
