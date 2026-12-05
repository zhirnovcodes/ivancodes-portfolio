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

/**
 * An HTML page in this repo, under pages/. It scrolls vertically; the visitor can change the window's height.
 * A `popup` page is a small dialog instead: a fixed size everywhere, and on mobile a centred window, not fullscreen.
 */
export interface WebPage extends BasePage {
  kind: 'web';
  /** Desktop (and mobile popups): the page's width in CSS px, scroll bar included. Fixed. */
  width: number;
  /** Desktop: the window's starting height in CSS px. Popups: their fixed height. */
  height: number;
  popup?: boolean;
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
  {
    id: 'Contacts',
    kind: 'web',
    title: 'Contact Me',
    icon: '/icons/contact-me.svg',
    url: '/pages/contacts/',
    width: 324,
    height: 550,
    popup: true,
    description:
      "Ivan - Tech Lead with 10 years in Professional Software Development. Contact Me and let's do something crazy together!",
  },
  {
    id: 'DAW',
    kind: 'web',
    title: "Let's Make Music!",
    icon: '/icons/make-music.svg',
    url: '/pages/daw/',
    width: 321,
    height: 460,
    popup: true,
    description:
      "Make music in Ivan's custom browser DAW with his own VST3 plugins: pick a genre preset or start from an empty project.",
  },
];

/** Pages with an icon on the desktop, in order. */
export const DESKTOP: readonly string[] = ['AboutMe', 'MyMusic', 'Contacts', 'DAW'];

export function findPage(id: string | null | undefined): Page | undefined {
  const wanted = id?.trim().toLowerCase();
  return PAGES.find((p) => p.id.toLowerCase() === wanted);
}
