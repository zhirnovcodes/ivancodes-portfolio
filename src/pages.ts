/**
 * Every page of the site. `?page=<id>` opens it; the id is matched case-insensitively.
 * v1 has plugin pages only; folder and web pages are specified in docs/site.md.
 */
export interface PluginPage {
  id: string;
  kind: 'plugin';
  title: string;
  icon: string;
  /** Where the plugin is deployed. Must end with a slash. */
  url: string;
}

export type Page = PluginPage;

export const PAGES: readonly Page[] = [
  { id: 'MyMusic', kind: 'plugin', title: 'My Music', icon: '/icons/my-music.svg', url: '/plugins/ivamp/' },
];

/** Pages with an icon on the desktop, in order. */
export const DESKTOP: readonly string[] = ['MyMusic'];

export function findPage(id: string | null): Page | undefined {
  const wanted = id?.trim().toLowerCase();
  return PAGES.find((p) => p.id.toLowerCase() === wanted);
}
