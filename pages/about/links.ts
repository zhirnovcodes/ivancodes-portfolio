/**
 * Every link on the About Me page, from the notes in docs/Design/AboutMe/Desktop.svg.
 * `page`: a page of this site (`?page=<id>`), opened in the site's own window.
 * `url`: anywhere else, opened in a new tab.
 */
export type Target = { page: string } | { url: string };

export interface IconLink {
  label: string;
  /** File name in img/icons/, without .svg. */
  icon: string;
  target: Target;
}

/** Single links, found by `data-link="<key>"` in index.html. */
export const LINKS = {
  portfolio: { page: 'portfolio' },
  cv: { page: 'CV' },
  workGames: { page: 'myworkgames' },
  workMusic: { page: 'myworkmusic' },
  daw: { page: 'daw' },
  littlePhysics: { page: 'littlephysics' },
  devLog: { url: 'https://www.youtube.com/@IvanCodesSoCanYou' },
  contacts: { page: 'contacts' },
  myMusic: { page: 'mymusic' },
} satisfies Record<string, Target>;

/** Beside the photo, in this order. */
export const SOCIALS: readonly IconLink[] = [
  { label: 'GitHub', icon: 'github', target: { url: 'https://github.com/zhirnovcodes' } },
  { label: 'YouTube', icon: 'youtube', target: { url: 'https://www.youtube.com/@IvanCodesSoCanYou' } },
  { label: 'LinkedIn', icon: 'linkedin', target: { url: 'https://www.linkedin.com/in/ivan-zhirnov-664879180/' } },
];

/** V91, the same links as at the bottom of Ivamp. The first is the big button. */
export const MUSIC: readonly IconLink[] = [
  { label: 'V91 on YouTube', icon: 'youtube', target: { url: 'https://www.youtube.com/@iamv91' } },
  { label: 'Bandcamp', icon: 'bandcamp', target: { url: 'https://iamv91.bandcamp.com/track/777exorcism' } },
  { label: 'SoundCloud', icon: 'soundcloud', target: { url: 'https://soundcloud.com/epvwzpdyv3pt' } },
  { label: 'Spotify', icon: 'spotify', target: { url: 'https://spotify.app.link/ELl4iBNpNXb?_p=c11029c39e057af1e51990fcefb4' } },
  { label: 'Apple Music', icon: 'applemusic', target: { url: 'https://music.apple.com/us/album/777exorcism-single/1844213442' } },
  { label: 'iTunes', icon: 'itunes', target: { url: 'https://music.apple.com/us/album/777exorcism-single/1844213442?ls=1&app=itunes' } },
  {
    label: 'YouTube Music',
    icon: 'youtubemusic',
    target: { url: 'https://www.youtube.com/watch?v=1T66QohX6Wo&list=RD1T66QohX6Wo&start_radio=1' },
  },
];

/** "What I'm working on": the boxes beside the work text show these in random order. */
export const GAMES: readonly { name: string; file: string }[] = [
  { name: 'Zynga Poker', file: 'zynga-poker' },
  { name: 'Wheel of Fortune', file: 'wheel-of-fortune' },
  { name: 'Cut the Rope', file: 'cut-the-rope' },
  { name: 'Om Nom: Run', file: 'om-nom-run' },
  { name: 'Evo Pop', file: 'evo-pop' },
  { name: 'Merge Punk', file: 'merge-punk' },
  { name: 'World Poker Club', file: 'world-poker-club' },
];

/** Little Planet Keeper's window plays these one after the other, each once through, in a loop. */
export const LPK_CLIPS: readonly { file: string; alt: string; ms: number }[] = [
  { file: 'physics', alt: 'Little Physics: thousands of particles in shades of purple', ms: 6700 },
  { file: 'keeper', alt: 'Little Planet Keeper: a small planet with pink creatures on it', ms: 2880 },
];
