import { readFile, writeFile } from 'node:fs/promises';

const sitemapPath = new URL('../dist/sitemap-0.xml', import.meta.url);
const sitemap = await readFile(sitemapPath, 'utf8');
const normalized = sitemap.replace(
  /(<lastmod>\d{4}-\d{2}-\d{2})T[^<]*(<\/lastmod>)/g,
  '$1$2',
);

await writeFile(sitemapPath, normalized);
