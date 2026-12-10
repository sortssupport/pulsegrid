import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

const SITE = 'https://pulsegrid.sortstoolstack.in';
const guideDates = new Map([...readFileSync(new URL('./src/data/guides.ts', import.meta.url), 'utf8')
  .matchAll(/slug: '([^']+)'[^\n]*?date: '(\d{4}-\d{2}-\d{2})'/g)].map(([, slug, date]) => [`${SITE}/blog/${slug}`, date]));

export default defineConfig({
  site: SITE,
  output: 'static',
  // Cloudflare Pages serves `page.html` at `/page` and 308-redirects `/page/` to it.
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [sitemap({
    filter: (page) => !/\/404\/?$/.test(page),
    serialize(item) {
      const url = item.url.length > SITE.length + 1 ? item.url.replace(/\/$/, '') : item.url;
      const lastmod = guideDates.get(url);
      return { url, ...(lastmod ? { lastmod: new Date(`${lastmod}T00:00:00Z`).toISOString() } : {}) };
    },
  })],
  vite: { plugins: [tailwindcss()] },
});
