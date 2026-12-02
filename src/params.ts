/** ?mobile=true / false; missing or anything else asks `detect`. Same rule as IvanDAW. */
export function readMobile(search: string, detect: () => boolean): boolean {
  const asked = new URLSearchParams(search).get('mobile')?.trim().toLowerCase();
  if (asked === 'true' || asked === '1') return true;
  if (asked === 'false' || asked === '0') return false;
  return detect();
}

/** A phone or tablet: the main pointer is a finger and nothing can hover. */
export const detectMobile = (): boolean => matchMedia('(hover: none) and (pointer: coarse)').matches;

/** The current query string with `page` set or removed; other parameters (mobile) stay. */
export function withPage(search: string, page: string | null): string {
  const q = new URLSearchParams(search);
  if (page === null) q.delete('page');
  else q.set('page', page);
  const s = q.toString();
  return s ? `?${s}` : '';
}

/** The plugin's address with the resolved mobile flag. */
export function pluginSrc(url: string, mobile: boolean, base: string): string {
  const u = new URL(url, base);
  u.searchParams.set('mobile', String(mobile));
  return u.href;
}
