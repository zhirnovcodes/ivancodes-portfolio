/**
 * Every page of the site. `?page=<id>` opens it; the id is matched case-insensitively.
 * Folder pages are specified in docs/site.md but not built yet.
 */
interface BasePage {
  id: string;
  title: string;
  icon: string;
  /** Where the page is served. Must end with a slash. */
  url: string;
  /** Link-preview text (src/meta.ts): one or two sentences, 80 to 160 characters. */
  description: string;
}

/** An external app in its own repo (docs/plugins.md). It sends its size when it is ready. */
export interface PluginPage extends BasePage {
  kind: 'plugin';
}

/** An HTML page in this repo, under pages/. It scrolls vertically; the visitor can change the window's height. */
export interface WebPage extends BasePage {
  kind: 'web';
  /** Desktop: the page's width in CSS px, scroll bar included. Fixed. */
  width: number;
  /** Desktop: the window's starting height in CSS px. */
  height: number;
}

export type Page = PluginPage | WebPage;

export const PAGES: readonly Page[] = [
  {
    id: 'AboutMe',
    kind: 'web',
    title: 'About Me',
    icon: '/icons/about-me.svg',
    url: '/pages/about/',
    width: 603,
    height: 420,
    description:
      'Tech Lead portfolio of Ivan: 10 years in Software Engineering, 8 years in Game Development. Electronic music producer.',
  },
  {
    id: 'MyMusic',
    kind: 'plugin',
    title: 'My Music',
    icon: '/icons/my-music.svg',
    url: '/plugins/ivamp/',
    description: 'Listen to V91 - electronic music producer with unique retro style.',
  },
];

/** Pages with an icon on the desktop, in order. */
export const DESKTOP: readonly string[] = ['AboutMe', 'MyMusic'];

export function findPage(id: string | null | undefined): Page | undefined {
  const wanted = id?.trim().toLowerCase();
  return PAGES.find((p) => p.id.toLowerCase() === wanted);
}
