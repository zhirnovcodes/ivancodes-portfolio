/** Every page of the site. `?page=<id>` opens it; the id is matched case-insensitively. */
interface BasePage {
  id: string;
  title: string;
  icon: string;
  /** Link-preview text (src/meta.ts): one or two sentences, 80 to 160 characters. */
  description: string;
}

/** An external app in its own repo (docs/plugins.md). It sends its size when it is ready. */
export interface PluginPage extends BasePage {
  kind: 'plugin';
  /** Where the plugin is served. Must end with a slash. */
  url: string;
}

/** A small window of icons, each opening another page of the site. */
export interface FolderPage extends BasePage {
  kind: 'folder';
  /** The pages it shows, in order. */
  items: readonly FolderItem[];
}

export interface FolderItem {
  page: string;
  /** The icon's caption in the folder; the page's title is often longer. */
  label: string;
  icon: string;
}

/**
 * An HTML page in this repo, under pages/. It scrolls vertically; the visitor can change the window's height.
 * A `popup` page is a small dialog instead: a fixed size everywhere, and on mobile a centred window, not fullscreen.
 */
export interface WebPage extends BasePage {
  kind: 'web';
  /** Where the page is served. Must end with a slash. */
  url: string;
  /** Desktop (and mobile popups): the page's width in CSS px, scroll bar included. Fixed. */
  width: number;
  /** Desktop: the window's starting height in CSS px. Popups: their fixed height. */
  height: number;
  popup?: boolean;
  /**
   * Desktop: a maximize button fills the screen with the window, and the page stretches to its width.
   * The page must lay itself out for any width from `width` up.
   */
  maximizable?: boolean;
  /** Opens the page on one of its items (`?project=`), for pages that have several: see pages/work/projects.ts. */
  project?: string;
}

export type Page = PluginPage | WebPage | FolderPage;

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
    description:
      'Listen to V91 - electronic music producer with unique retro style. Play it here in this online player with audio reactive visuals.',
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
  {
    id: 'MyWork',
    kind: 'folder',
    title: "What I'm Working On",
    icon: '/icons/my-work.svg',
    items: [
      { page: 'MyWorkMusic', label: 'Music', icon: '/icons/work-music.png' },
      { page: 'MyWorkGames', label: 'Game Development', icon: '/icons/work-games.png' },
    ],
    description:
      "What Ivan is working on now: VST3 plugins and a browser DAW for music, and games like Little Planet Keeper.",
  },
  {
    id: 'MyWorkMusic',
    kind: 'web',
    title: "What I'm Working On (Music)",
    icon: '/icons/work-music.png',
    url: '/pages/work/music/',
    width: 494,
    height: 554,
    maximizable: true,
    description:
      "Ivan's music projects: IvanDAW, his custom browser DAW, VST3 synths like Brimstone Bass and Axolotl Pad, and more.",
  },
  {
    id: 'MyWorkGames',
    kind: 'web',
    title: "What I'm Working On (Game Development)",
    icon: '/icons/work-games.png',
    url: '/pages/work/games/',
    width: 494,
    height: 554,
    maximizable: true,
    description:
      "Ivan's game projects: Little Planet Keeper, Little Physics and Little Needs, plus freelance work and prototypes.",
  },
  {
    // The Game Development page, opened on Little Physics. Listed after MyWorkGames, whose link-preview tags the
    // shared HTML file gets at build time (vite.config.ts); the Worker swaps in these for ?page=LittlePhysics.
    id: 'LittlePhysics',
    kind: 'web',
    title: 'Little Physics',
    icon: '/icons/little-physics.svg',
    url: '/pages/work/games/',
    project: 'little-physics',
    width: 494,
    height: 554,
    maximizable: true,
    description:
      'Little Physics: a Unity ECS physics package for large-scale simulations of up to 1,000,000 entities. On the Unity Asset Store.',
  },
  {
    // The same layout as What I'm Working On (pages/work/), with one list of projects instead of categories.
    id: 'WorkExperience',
    kind: 'web',
    title: 'Work Experience',
    icon: '/icons/work-experience.svg',
    url: '/pages/work/experience/',
    width: 494,
    height: 554,
    maximizable: true,
    description:
      'Games Ivan worked on: Cut the Rope Daily, Om Nom: Run, Evo Pop, Zynga Poker, Wheel of Fortune, World Poker Club and more.',
  },
];

/** Pages with an icon on the desktop, in order. */
export const DESKTOP: readonly string[] = ['AboutMe', 'MyMusic', 'Contacts', 'DAW', 'MyWork', 'WorkExperience', 'LittlePhysics'];

export function findPage(id: string | null | undefined): Page | undefined {
  const wanted = id?.trim().toLowerCase();
  return PAGES.find((p) => p.id.toLowerCase() === wanted);
}
