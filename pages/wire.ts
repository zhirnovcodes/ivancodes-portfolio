/**
 * Links on the web pages. `page`: a page of this site (`?page=<id>`), opened in the site's own window.
 * `url`: anywhere else, opened in a new tab. Shared by the web pages.
 */
export type Target = { page: string } | { url: string };

const inSite = window.parent !== window;

/** Makes `a` go to `target`: a site page opens in the site's window, anything else in a new tab. */
export function wire(a: HTMLAnchorElement, target: Target): void {
  if ('url' in target) {
    a.href = target.url;
    a.target = '_blank';
    a.rel = 'noopener';
    return;
  }
  a.href = `/?page=${encodeURIComponent(target.page)}`;
  a.target = '_top';
  a.addEventListener('click', (e) => {
    if (!inSite || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    window.parent.postMessage({ type: 'ivancodes:open', page: target.page }, location.origin);
  });
}
