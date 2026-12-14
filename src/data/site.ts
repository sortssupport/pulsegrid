export const SITE_URL = 'https://pulsegrid.sortstoolstack.in';

export function absoluteUrl(pathname: string) {
  const path = pathname.replace(/^https?:\/\/[^/]+/i, '').replace(/\/index(\.html)?$/, '/').replace(/\.html$/, '');
  const normalized = path === '/' ? '/' : `/${path.replace(/^\/+|\/+$/g, '')}/`;
  return `${SITE_URL}${normalized}`;
}

export const contactEmail = 'sortssupport@gmail.com';
export const instagramUrl = 'https://www.instagram.com/sortstoolstack.in/';

export const siteProperties = [
  { name: 'SORTS ToolStack', url: 'https://sortstoolstack.in/' },
  { name: 'DevTools', url: 'https://devtools.sortstoolstack.in/' },
  { name: 'Imvora', url: 'https://imvora.sortstoolstack.in/' },
  { name: 'PulseGrid', url: 'https://pulsegrid.sortstoolstack.in/' },
  { name: 'Pageox', url: 'https://pageox.sortstoolstack.in/' },
  { name: 'Numix', url: 'https://numix.sortstoolstack.in/' },
  { name: 'Plagix', url: 'https://plagix.sortstoolstack.in/' },
  { name: 'Logiqo', url: 'https://logiqo.sortstoolstack.in/' },
] as const;
