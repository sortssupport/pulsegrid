import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

const SITE = 'https://pulsegrid.sortstoolstack.in';
const sitemapLastmod = new Date().toISOString().slice(0, 10);

export default defineConfig({
  site: SITE,
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      filter: (page) => !/\/404\/?$/.test(page),
      serialize(item) {
        return { ...item, lastmod: sitemapLastmod };
      },
    }),
  ],
  vite: { plugins: [tailwindcss()] },
});
