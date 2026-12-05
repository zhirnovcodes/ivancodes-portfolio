/** Every link on Let's Make Music, from docs/Design/DAW/MakeMusic (1).svg and its notes. */
import type { Target } from '../wire.ts';

const DAW = 'https://ivancodes.dev/daw/';

/** Single links, found by `data-link="<key>"` in index.html. */
export const LINKS = {
  workMusic: { page: 'myworkmusic' },
  emptyProject: { url: DAW },
} satisfies Record<string, Target>;

/** The genre buttons, in this order. `icon`: the file name in img/, without .svg (drawn by scripts/make-icons.mjs). */
export const GENRES: readonly { label: string; icon: string; preset: string }[] = [
  { label: 'Tutorial', icon: 'tutorial', preset: 'instructions' },
  { label: 'House', icon: 'house', preset: 'allinstruments' },
  { label: 'Hard Techno', icon: 'hard-techno', preset: 'chakaponitechno150' },
  { label: 'Dream Pop', icon: 'dream-pop', preset: 'Axolotl' },
  { label: 'Hip Hop', icon: 'hip-hop', preset: 'hiphop' },
];

export const presetUrl = (preset: string): string => `${DAW}?preset=${encodeURIComponent(preset)}`;
