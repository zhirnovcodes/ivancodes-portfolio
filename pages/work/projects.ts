/**
 * What I'm Working On: the project buttons of each page, by category, in this order (docs/Design/My Projects).
 * The buttons do nothing yet: each will show its project in the white area.
 */
export interface Category {
  name: string;
  projects: readonly string[];
}

export type Topic = 'music' | 'games';

export const TOPICS: Record<Topic, readonly Category[]> = {
  music: [
    { name: 'DAW', projects: ['DAW'] },
    { name: 'VST', projects: ['Beatality', 'Brimstone Bass', 'Axolotl Pad', 'Banana Chords', 'Choco Arpegio'] },
    { name: 'Other', projects: ['Music Hands', 'Korg Metronome'] },
  ],
  games: [
    { name: 'Little Planet Keeper', projects: ['Little Planet Keeper', 'Little Physics', 'Little Needs'] },
    { name: 'Freelance and Prototypes', projects: ['Lost In a Cave', 'Ivan Codes', 'Nature of the Sound'] },
  ],
};
