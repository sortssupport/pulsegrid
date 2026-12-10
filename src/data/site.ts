export const SITE_URL = 'https://pulsegrid.sortstoolstack.in';

// Canonical URLs never end in a slash (except the homepage) to match `trailingSlash: 'never'`.
export function absoluteUrl(pathname: string) {
  const path = pathname.replace(/\/index(\.html)?$/, '/').replace(/\.html$/, '');
  const normalized = path === '/' ? '/' : path.replace(/\/+$/, '');
  return `${SITE_URL}${normalized.startsWith('/') ? normalized : `/${normalized}`}`;
}
