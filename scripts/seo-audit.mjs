// SEO audit for the built site (default) or a deployed site (`--live [baseUrl]`).
// Usage: npm run build && npm run audit:seo            -> audits dist/
//        npm run audit:seo -- --live                   -> audits production over HTTP
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const SITE = 'https://pulsegrid.sortstoolstack.in';
const DIST = new URL('../dist/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const liveIndex = process.argv.indexOf('--live');
const live = liveIndex !== -1;
const base = live ? (process.argv[liveIndex + 1]?.startsWith('http') ? process.argv[liveIndex + 1] : SITE).replace(/\/$/, '') : SITE;

const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const attr = (html, re) => { const m = html.match(re); return m ? decode(m[1]) : ''; };
function parse(html) {
  return {
    title: attr(html, /<title>([^<]*)<\/title>/i),
    description: attr(html, /<meta name="description" content="([^"]*)"/i),
    canonical: attr(html, /<link rel="canonical" href="([^"]*)"/i),
    robots: attr(html, /<meta name="robots" content="([^"]*)"/i),
    h1: attr(html, /<h1[^>]*>([\s\S]*?)<\/h1>/i).replace(/<[^>]+>/g, '').trim(),
    words: html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length,
    links: [...html.matchAll(/<a [^>]*href="(\/[^"#?]*)/g)].map((m) => m[1]),
    jsonLd: [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]),
  };
}

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]);
}
// Mirrors Cloudflare Pages: directory index files are served at trailing-slash URLs.
const pathFor = (file) => {
  const path = '/' + relative(DIST, file).split(sep).join('/').replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '');
  return path === '/' ? '/' : path.endsWith('/') ? path : `${path}/`;
};

function sitemapUrls(read) {
  const index = read('sitemap-index.xml');
  const files = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(SITE + '/', ''));
  return new Map(files.flatMap((f) => [...read(f).matchAll(/<url><loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?/g)].map((m) => [m[1], m[2] ?? ''])));
}

async function fetchNoFollow(url) {
  const res = await fetch(url, { redirect: 'manual', headers: { 'user-agent': 'PulsegridSeoAudit/1.0' } });
  return { status: res.status, location: res.headers.get('location') ?? '', body: res.status === 200 ? await res.text() : '' };
}

const rows = [];
const problems = [];
let sitemap;
let pages;

if (!live) {
  if (!existsSync(DIST)) { console.error('dist/ not found. Run `npm run build` first.'); process.exit(1); }
  sitemap = sitemapUrls((f) => readFileSync(join(DIST, f), 'utf8'));
  pages = walk(DIST).filter((f) => f.endsWith('.html') && !/(^|[\\/])404\.html$/.test(f) && !/google[0-9a-f]+\.html$/.test(f))
    .map((f) => ({ path: pathFor(f), html: readFileSync(f, 'utf8'), status: 200, location: '' }));
} else {
  const read = async (f) => (await fetchNoFollow(`${base}/${f}`)).body;
  const idx = await read('sitemap-index.xml');
  const files = [...idx.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(SITE + '/', ''));
  const contents = Object.fromEntries(await Promise.all(files.map(async (f) => [f, await read(f)])));
  sitemap = sitemapUrls((f) => f === 'sitemap-index.xml' ? idx : contents[f]);
  pages = await Promise.all([...sitemap.keys()].map(async (url) => {
    const path = url.replace(SITE, '') || '/';
    const r = await fetchNoFollow(base + path);
    return { path, html: r.body, status: r.status, location: r.location };
  }));
}

const known = new Set(pages.map((p) => p.path));
const byTitle = new Map(), byDesc = new Map();
for (const page of pages) {
  const url = SITE + page.path;
  const meta = parse(page.html);
  const noindex = /noindex/i.test(meta.robots);
  const issues = [];
  if (page.status !== 200) issues.push(`HTTP ${page.status}${page.location ? ` -> ${page.location}` : ''}`);
  if (!meta.canonical && !noindex) issues.push('missing canonical');
  if (meta.canonical && meta.canonical !== url) issues.push(`canonical mismatch (${meta.canonical})`);
  if (!noindex && !sitemap.has(url)) issues.push('not in sitemap');
  if (noindex && sitemap.has(url)) issues.push('noindex page in sitemap');
  if (!meta.title) issues.push('missing title');
  if (!meta.description) issues.push('missing description');
  if (meta.title.length > 70) issues.push(`long title (${meta.title.length})`);
  if (meta.description.length > 170 || (meta.description && meta.description.length < 50)) issues.push(`description length ${meta.description.length}`);
  if (!meta.h1) issues.push('missing h1');
  for (const block of meta.jsonLd) { try { JSON.parse(block); } catch { issues.push('invalid JSON-LD'); } }
  const badLinks = [...new Set(meta.links.filter((l) => l !== '/' && (!l.endsWith('/') || /\.html$/.test(l))))];
  if (badLinks.length) issues.push(`non-canonical internal links: ${badLinks.join(', ')}`);
  if (!live) {
    const broken = [...new Set(meta.links.filter((l) => {
      const target = l === '/' ? '/' : `${l.replace(/\/+$/, '')}/`;
      const output = target === '/' ? join(DIST, 'index.html') : join(DIST, target.slice(1), 'index.html');
      return !known.has(target) && !existsSync(output);
    }))];
    if (broken.length) issues.push(`broken internal links: ${broken.join(', ')}`);
  }
  (byTitle.get(meta.title) ?? byTitle.set(meta.title, []).get(meta.title)).push(url);
  (byDesc.get(meta.description) ?? byDesc.set(meta.description, []).get(meta.description)).push(url);
  rows.push({ url, status: page.status, redirect: page.location, canonical: meta.canonical, indexable: page.status === 200 && !noindex && meta.canonical === url,
    robots: meta.robots || 'index, follow', inSitemap: sitemap.has(url), lastmod: sitemap.get(url) ?? '', words: meta.words, title: meta.title, description: meta.description, issues });
}
for (const [value, urls] of [...byTitle, ...byDesc]) if (value && urls.length > 1) problems.push(`Duplicate title/description "${value}" on ${urls.join(', ')}`);
for (const url of sitemap.keys()) if (!rows.some((r) => r.url === url)) problems.push(`Sitemap URL has no page: ${url}`);
if ([...sitemap.keys()].some((u) => u !== SITE + '/' && !u.endsWith('/'))) problems.push('Sitemap contains non-trailing-slash URLs');

// Duplicate-variant detection: the non-trailing-slash form should redirect to the canonical URL.
if (live) {
  await Promise.all(rows.filter((r) => !r.url.endsWith('.in/')).map(async (row) => {
    const variant = await fetchNoFollow(base + row.url.replace(SITE, '').replace(/\/$/, ''));
    row.slashVariant = `${variant.status} -> ${variant.location}`;
    const target = variant.location ? new URL(variant.location, base).href.replace(base, SITE) : '';
    if (![301, 308].includes(variant.status) || target !== row.url) row.issues.push(`trailing-slash variant returns ${row.slashVariant}`);
  }));
  for (const f of ['robots.txt', 'sitemap-index.xml']) { const r = await fetchNoFollow(`${base}/${f}`); if (r.status !== 200) problems.push(`/${f} returned ${r.status}`); }
}

rows.sort((a, b) => a.url.localeCompare(b.url));
const esc = (s) => String(s).replace(/\|/g, '\\|');
const lines = [
  `# PULSEGRID SEO audit (${live ? `live: ${base}` : 'build output: dist/'})`, '',
  `Generated ${new Date().toISOString()} · ${rows.length} pages · ${sitemap.size} sitemap URLs · ${rows.filter((r) => r.issues.length).length} pages with issues`, '',
  '| URL | HTTP | Redirect | Canonical | Indexable | Robots | In sitemap | lastmod | Words | Title | Description | ' + (live ? 'Slash variant | ' : '') + 'Issues |',
  '|' + ' --- |'.repeat(live ? 13 : 12),
  ...rows.map((r) => `| ${r.url} | ${r.status} | ${r.redirect || '—'} | ${r.canonical === r.url ? 'self' : esc(r.canonical || '—')} | ${r.indexable ? 'yes' : 'no'} | ${r.robots} | ${r.inSitemap ? 'yes' : 'no'} | ${r.lastmod ? r.lastmod.slice(0, 10) : '—'} | ${r.words} | ${esc(r.title)} | ${esc(r.description)} | ${live ? `${r.slashVariant ?? '—'} | ` : ''}${esc(r.issues.join('; ') || 'OK')} |`),
  '', '## Site-wide findings', '', ...(problems.length ? problems.map((p) => `- ${p}`) : ['- None']), '',
];
const out = new URL(`../seo-audit-report${live ? '-live' : ''}.md`, import.meta.url);
writeFileSync(out, lines.join('\n'));
const failing = rows.filter((r) => r.issues.length);
for (const r of failing) console.log(`✗ ${r.url}: ${r.issues.join('; ')}`);
for (const p of problems) console.log(`✗ ${p}`);
console.log(`${rows.length} pages audited, ${failing.length} with issues, ${problems.length} site-wide findings. Report: ${out.pathname}`);
process.exit(failing.length || problems.length ? 1 : 0);
