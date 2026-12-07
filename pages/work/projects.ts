/**
 * What I'm Working On and Work Experience: the project buttons of each page, by category (Work Experience has none), in
 * this order (docs/Design/My Projects), and what each shows in the white view. The text comes from the old portfolio
 * (zhirnovcodes.github.io/IvanCodesPortfolio: working-on.html, freelance.html, projects.html, projects-non-game.html), in the same order:
 * heading, status, video, text, lists, pictures, links.
 */

import { GENRES, LINKS as DAW_LINKS, presetUrl } from '../daw/links.ts';

/** A paragraph: plain text, with links and coloured words in it (`tag`: dark yellow, `warn`: red). */
export type Inline = string | { text: string; url: string } | { text: string; tone: 'tag' | 'warn' };

export type Block =
  | { kind: 'status'; text: string }
  /** A blue line in bigger type. */
  | { kind: 'headline'; text: string }
  /** Let's Make Music's genre buttons: `icon` is a file in pages/daw/img/, without .svg. */
  | { kind: 'genres'; items: readonly { label: string; icon: string; url: string }[] }
  /** A big raised Win95 button with rainbow text: a link that stands out, such as where to get the project. */
  | { kind: 'button'; text: string; url: string }
  | { kind: 'text'; parts: readonly Inline[] }
  | { kind: 'list'; items: readonly string[] }
  /** A YouTube video, played in the page (youtube-nocookie.com). */
  | { kind: 'youtube'; id: string; title: string }
  | { kind: 'vimeo'; id: string; title: string }
  /** A video file. */
  | { kind: 'video'; src: string; title: string }
  /**
   * Pictures in pages/work/img/, side by side when there is room. `from: 'about'`: a file of About Me's
   * (pages/about/img/), so the browser loads it once for both.
   */
  | { kind: 'images'; items: readonly { file: string; alt: string; from?: 'about' }[] }
  /** A row of links, separated by dots. */
  | { kind: 'links'; items: readonly { text: string; url: string }[] };

export interface Section {
  title: string;
  blocks: readonly Block[];
}

export interface Project {
  name: string;
  /**
   * Button picture, a file in pages/work/img/: a 22x24 .svg drawn by scripts/make-icons.mjs, shown pixelated, or an
   * 88x96 picture (Work Experience: cut from docs/Design/What I worked On). None: a grey placeholder.
   */
  icon?: string;
  /** What the view shows. None yet: the button does nothing. */
  sections?: readonly Section[];
}

/** How `?project=` names a project: "Little Physics" is `little-physics`, "Om Nom: Run" is `om-nom-run`. */
export const projectId = (p: Project): string => p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export interface Category {
  name: string;
  projects: readonly Project[];
}

/** Pages with categories. Work Experience is one plain list: EXPERIENCE. */
export type Topic = 'music' | 'games';

/**
 * The old portfolio's video files are too big for this site's hosting (Cloudflare serves files up to 25 MiB; Little
 * Needs' is 29 MB), so they play from where they are.
 */
const OLD_VIDEOS = 'https://zhirnovcodes.github.io/IvanCodesPortfolio/assets/videos/';

const ITCH = 'https://petr-pes.itch.io/';
const LITTLE_PHYSICS_STORE = 'https://assetstore.unity.com/packages/tools/physics/little-physics-398910';

const LITTLE_PLANET_KEEPER: Section = {
  title: 'Little Planet Keeper',
  blocks: [
    {
      kind: 'text',
      parts: [
        'At the moment I’m deeply involved in learning ECS and data-oriented design. I believe that with AI on its side ' +
          'it might become a future of game development.',
      ],
    },
    {
      kind: 'text',
      parts: [
        'I started working on my own project, and in between decided to sell intermediate packages to the Unity Asset ' +
          'Store (WIP).',
      ],
    },
    // The old page said "All of the packages above": here each package has its own button.
    {
      kind: 'text',
      parts: [
        'All of the packages (Little Physics, Little Needs, Little Actions) will be used in my upcoming Unity ECS ' +
          'project — Little Planet Keeper — a planet simulator where you control tens of thousands of entities.',
      ],
    },
    { kind: 'text', parts: ['Prototype:'] },
    { kind: 'vimeo', id: '1097514585', title: 'Little Planet Keeper prototype' },
    { kind: 'links', items: [{ text: 'Play in browser on itch.io', url: ITCH }] },
  ],
};

const LITTLE_PHYSICS: Section = {
  title: 'Little Physics',
  blocks: [
    { kind: 'button', text: 'Available on the Unity Asset Store', url: LITTLE_PHYSICS_STORE },
    { kind: 'youtube', id: 'SvjItMu0dro', title: 'Little Physics' },
    {
      kind: 'text',
      parts: [
        'Little Physics is a Unity ECS physics package for large-scale simulations. Pause or speed up the simulation, ' +
          'use dynamic, static, kinematic, and trigger bodies, and tune LOD for simulation accuracy. A spatial map limits ' +
          'object-to-object collisions to a volume you define. The package supports directional and radial gravity, ' +
          'friction, and custom job interfaces for collision detection and linecasts.',
      ],
    },
    {
      kind: 'text',
      parts: [
        'With ECS, Burst, and multithreading, it can handle on the order of 1,000,000 entities. It suits low-determinism ' +
          'workloads such as crowds, liquids, and particles.',
      ],
    },
    {
      kind: 'links',
      items: [
        { text: 'Get it on the Unity Asset Store', url: LITTLE_PHYSICS_STORE },
      ],
    },
  ],
};

const LITTLE_NEEDS: Section = {
  title: 'Little Needs',
  blocks: [
    { kind: 'status', text: 'In development' },
    { kind: 'video', src: `${OLD_VIDEOS}what_i_work_on/need_based_ai.mp4`, title: 'Little Needs' },
    {
      kind: 'text',
      parts: [
        'Need-based decision system based on an article by ',
        { text: 'Robert Zubek', url: 'https://robert.zubek.net/publications/Needs-based-AI-draft.pdf' },
        ' — for Unity ECS.',
      ],
    },
    {
      kind: 'list',
      items: [
        'Allows setting up actions for entities to choose from.',
        'User-defined list of needs.',
        'Convenient setup of advertised needs with attenuation.',
      ],
    },
    {
      kind: 'images',
      items: [
        {
          file: 'little-needs-advertiser.png',
          alt: 'Unity Inspector: Stat Advertiser Authoring with advertised fullness and Eat action',
        },
        { file: 'little-needs-attenuation.png', alt: 'Unity Inspector: Animal Stats Authoring and needs attenuation curves' },
      ],
    },
  ],
};

const LITTLE_ACTIONS: Section = {
  title: 'Little Actions',
  blocks: [
    { kind: 'status', text: 'In development' },
    { kind: 'video', src: `${OLD_VIDEOS}what_i_work_on/action_chain.mp4`, title: 'Little Actions' },
    { kind: 'text', parts: ['Action chaining for Unity ECS.'] },
    {
      kind: 'list',
      items: [
        'Allows a chain of actions.',
        'Can edit the chain at runtime.',
        'A managed-to-unmanaged interpreter lets you create actions in managed C# as classes and then translate them ' +
          'into Burst-compatible multithreaded code.',
      ],
    },
  ],
};

const LOST_IN_A_CAVE: Section = {
  title: 'Lost In A Cave',
  blocks: [
    { kind: 'button', text: 'Play on itch.io', url: `${ITCH}lost-in-a-cave` },
    { kind: 'video', src: `${OLD_VIDEOS}freelance/Lost%20in%20a%20cave.mp4`, title: 'Lost In A Cave' },
    {
      kind: 'list',
      items: [
        'Prototype made for a soft skills school.',
        'Two-player multiplayer: one player is lost in a cave, the other guides them out by phone.',
        'The second player has a map, figures out where the lost player is, and leads them out with messages.',
        'Battery drains when using the flashlight or sending texts.',
        'The cave has traps and landmarks.',
        'Server connects players over WebSocket, hosted on Railway.',
      ],
    },
    {
      kind: 'images',
      items: [{ file: 'lost-in-a-cave-map.png', alt: 'Lost In A Cave map and phone UI for the guiding player' }],
    },
    {
      kind: 'links',
      items: [
        { text: 'Play on itch.io', url: `${ITCH}lost-in-a-cave` },
        { text: 'GitHub', url: 'https://github.com/zhirnovcodes/LostInACave' },
        { text: 'Server', url: 'https://github.com/zhirnovcodes/Lost-In-A-Cave-Server' },
      ],
    },
  ],
};

const IVAN_CODES_YOUTUBE = 'https://www.youtube.com/@IvanCodesSoCanYou';

const IVAN_CODES: Section = {
  title: 'YouTube Channel Ivan Codes',
  blocks: [
    { kind: 'button', text: 'Watch on YouTube', url: IVAN_CODES_YOUTUBE },
    { kind: 'youtube', id: 'E2M__WlXrI0', title: 'YouTube Channel Ivan Codes' },
    {
      kind: 'list',
      items: [
        'Created an automated system that generates Unity visuals with DOTween and UniTask.',
        'Builds animations and sequences from prompt-based tasks in Shortcuts.',
        'Runs prompts in Cursor.',
      ],
    },
    { kind: 'links', items: [{ text: 'YouTube', url: IVAN_CODES_YOUTUBE }] },
  ],
};

const NATURE_OF_THE_SOUND: Section = {
  title: 'Lecture for Nature of the Sound',
  blocks: [
    { kind: 'youtube', id: 'v6_DvcnXB1U', title: 'Nature of the Sound' },
    { kind: 'vimeo', id: '1018874379', title: 'Lecture for Nature of the Sound' },
    {
      kind: 'list',
      items: [
        'Lecture given at an event in Minsk, Belarus for 200 visitors.',
        'Demonstrated how the physics of sound works using Unity URP simulations.',
        'Molecule simulations are done with compute shaders.',
        'Animations are done with DOTween and UniTask.',
      ],
    },
    { kind: 'video', src: `${OLD_VIDEOS}freelance/nature%20of%20the%20sound.mp4`, title: 'Nature of the Sound simulations' },
  ],
};

const MUSIC_HANDS: Section = {
  title: 'Music Hands',
  blocks: [
    { kind: 'button', text: 'Try it out here', url: 'https://ivancodes.dev/daw/?preset=musichands1' },
    { kind: 'youtube', id: 'cGj63p7LfAU', title: 'Music Hands' },
    {
      kind: 'text',
      parts: [
        'Control Ableton, FL Studio and TouchDesigner with your webcam. Music Hands is an open-source virtual MIDI ' +
          'controller powered by hand tracking.',
      ],
    },
    {
      kind: 'text',
      parts: [
        'It turns a webcam into a gesture-based MIDI controller: it tracks hand positions and gestures (open hand and ' +
          'fist grip) in real time and maps them to MIDI sliders and triggers for any DAW or creative software on Windows.',
      ],
    },
    { kind: 'text', parts: ['Tools and plugins:'] },
    {
      kind: 'list',
      items: ['Google MediaPipe, for hand tracking.', 'loopMIDI, a virtual MIDI port for Windows.'],
    },
    {
      kind: 'links',
      items: [
        { text: 'GitHub', url: 'https://github.com/zhirnovcodes/MusicHands' },
        { text: 'YouTube', url: 'https://youtu.be/cGj63p7LfAU' },
        { text: 'MediaPipe', url: 'https://developers.google.com/mediapipe' },
        { text: 'loopMIDI', url: 'https://www.tobias-erichsen.de/software/loopmidi.html' },
      ],
    },
  ],
};

const VOLCA_METRONOME: Section = {
  title: 'Volca Metronome',
  blocks: [
    { kind: 'button', text: 'Try it out here', url: 'https://zhirnovcodes.github.io/VolcaMetronomeSite/' },
    {
      kind: 'text',
      parts: [
        'A clock signal for electronic music instruments. Volca Metronome plays a short single square pulse in a loop, ' +
          'and the instrument on the other end of the cable follows it as its sync signal.',
      ],
    },
    {
      kind: 'text',
      parts: ['I made it to keep my KORG Volca Sample 2 and Volca Drums in time.'],
    },
    { kind: 'text', parts: ['How to use it:'] },
    {
      kind: 'list',
      items: [
        'Open it in the browser on your phone or computer.',
        'Connect it to your device’s sync input with an AUX cable.',
        'Set the tempo and volume, and press Play.',
        'Playing along with other devices? Nudge it into step with the Slow and Fast buttons.',
      ],
    },
    { kind: 'images', items: [{ file: 'volca-metronome.png', alt: 'Volca Metronome' }] },
    {
      kind: 'links',
      items: [
        { text: 'Try it out', url: 'https://zhirnovcodes.github.io/VolcaMetronomeSite/' },
        { text: 'GitHub', url: 'https://github.com/zhirnovcodes/volca-metronome' },
      ],
    },
  ],
};

/** The Let's Make Music page (pages/daw/), in the same order. Its "VST3 plugins" link led here, so it is plain text. */
const DAW: Section = {
  title: 'Let’s Make Music!',
  blocks: [
    { kind: 'text', parts: ['Lately, my hyperfixation has been making VST3 plugins for electronic music production.'] },
    { kind: 'headline', text: 'You can see how they work right here in my custom DAW!' },
    { kind: 'images', items: [{ file: 'daw.gif', from: 'about', alt: 'IvanDAW: synth windows on a teal desktop' }] },
    {
      kind: 'text',
      parts: ['Select a genre you like, or start with an ', { text: 'empty project', url: DAW_LINKS.emptyProject.url }],
    },
    { kind: 'genres', items: GENRES.map((g) => ({ label: g.label, icon: g.icon, url: presetUrl(g.preset) })) },
    {
      kind: 'text',
      parts: [
        { text: 'Note', tone: 'tag' },
        ': the current version runs best in a ',
        { text: 'desktop browser', tone: 'warn' },
        '. The mobile version is a bit laggy and has fewer features (we’re working on it).',
      ],
    },
  ],
};

export const TOPICS: Record<Topic, readonly Category[]> = {
  music: [
    { name: 'DAW', projects: [{ name: 'DAW', icon: 'daw.svg', sections: [DAW] }] },
    {
      name: 'VST',
      projects: [
        { name: 'Beatality' },
        { name: 'Brimstone Bass' },
        { name: 'Axolotl Pad' },
        { name: 'Banana Chords' },
        { name: 'Choco Arpegio' },
      ],
    },
    { name: 'Other', projects: [{ name: 'Music Hands', icon: 'music-hands.svg', sections: [MUSIC_HANDS] }, { name: 'Volca Metronome', icon: 'volca-metronome.svg', sections: [VOLCA_METRONOME] }] },
  ],
  games: [
    {
      name: 'Little Planet Keeper',
      projects: [
        { name: 'Little Planet Keeper', icon: 'little-planet-keeper.svg', sections: [LITTLE_PLANET_KEEPER] },
        { name: 'Little Physics', icon: 'little-physics.svg', sections: [LITTLE_PHYSICS] },
        // Little Needs and Little Actions are shown together.
        { name: 'Little Needs', icon: 'little-needs.svg', sections: [LITTLE_NEEDS, LITTLE_ACTIONS] },
      ],
    },
    {
      name: 'Freelance and Prototypes',
      projects: [
        { name: 'Lost In a Cave', icon: 'lost-in-a-cave.svg', sections: [LOST_IN_A_CAVE] },
        { name: 'Ivan Codes', icon: 'ivan-codes.svg', sections: [IVAN_CODES] },
        { name: 'Nature of the Sound', icon: 'nature-of-the-sound.svg', sections: [NATURE_OF_THE_SOUND] },
      ],
    },
  ],
};

/** Work Experience: the old portfolio's projects.html. Each ends on its store page. */
const PLAY = 'https://play.google.com/store/apps/details?id=';

const job = (title: string, media: Block | null, items: readonly string[], store?: { text: string; url: string }): Section => ({
  title,
  blocks: [...(media ? [media] : []), { kind: 'list', items }, ...(store ? [{ kind: 'links' as const, items: [store] }] : [])],
});

const yt = (id: string, title: string): Block => ({ kind: 'youtube', id, title });

/** In the old page's order. A button's name is short; its section has the old page's full heading. */
export const EXPERIENCE: readonly Project[] = [
  {
    name: 'Cut the Rope Daily',
    icon: 'cut-the-rope-daily.png',
    sections: [
      job(
        'Cut The Rope Daily',
        yt('8ChzVBC2-10', 'Cut The Rope Daily'),
        [
          'Participated in the game release.',
          'Developed new game mechanics using the game’s custom physics.',
          'Prototyped new game ideas with the art department.',
          'Worked on character models integration.',
          'Worked on ads and in-game purchases.',
          'Handled asset distribution.',
          'Worked with particle systems.',
          'Worked on UI.',
        ],
        { text: 'Google Play', url: `${PLAY}com.netflix.NGP.CutTheRopeDaily` },
      ),
    ],
  },
  {
    name: 'Evo Pop',
    icon: 'evo-pop.png',
    sections: [
      job(
        'Evo Pop',
        yt('UW2NQ2LslG8', 'Evo Pop'),
        [
          'Supported an existing game.',
          'Migrated the server to Nakama.',
          'Added new levels.',
          'Added banner ads (AppLovin).',
          'Set up TeamCity and Unity for CI/CD.',
          'Worked on UI.',
        ],
        { text: 'Google Play', url: `${PLAY}com.zeptolab.evopop` },
      ),
    ],
  },
  {
    name: 'Om Nom: Run',
    icon: 'om-nom-run.png',
    sections: [
      job(
        'Om Nom: Run',
        yt('kTJikKvjhKQ', 'Om Nom: Run'),
        [
          'Supported an existing game.',
          'Added new levels.',
          'Worked on character models integration.',
          'Added banner ads (AppLovin).',
          'Added a subscription product.',
          'Added skippable ads.',
          'Set up TeamCity and Unity for CI/CD.',
          'Worked on UI and bug fixes.',
        ],
        { text: 'Google Play', url: `${PLAY}com.zeptolab.omnomrun.google` },
      ),
    ],
  },
  {
    name: 'Merge Punk',
    icon: 'merge-punk.png',
    sections: [
      job('Merge Punk: Tower Defense TD + Merge Royale (MVP)', yt('OgP-EI9YQqM', 'Merge Punk'), [
        'Participated in the game release.',
        'Programmed the game battle scenario.',
        'Worked on bot logic.',
        'Worked with AI state machines.',
        'Worked on animations with DOTween.',
        'Worked with particle systems.',
        'Worked on animation rig.',
        'Worked on in-game shop and purchases.',
      ]),
    ],
  },
  {
    name: 'World Poker Club',
    icon: 'world-poker-club.png',
    sections: [
      job(
        'Crazy Panda — Core + World Poker Club',
        yt('4vVHN1HScmM', 'World Poker Club'),
        [
          'Supported web, desktop, and mobile.',
          'Worked with social media APIs.',
          'Worked on Unity IAP with a custom server approval pipeline.',
          'Built authorization with social media REST APIs and the company server.',
          'Worked on the server side with Node.js.',
          'Migrated C# to TypeScript.',
          'Worked on GDPR.',
          'Worked on the Xsolla purchase pipeline.',
          'Worked with Facebook and Google APIs.',
          'Handled assets delivery.',
          'Set up CI/CD.',
          'Worked on in-game UI.',
          'Worked on multiplayer support.',
        ],
        { text: 'Google Play', url: `${PLAY}air.ru.crazypanda.wpcm` },
      ),
    ],
  },
  {
    name: 'Zynga Poker',
    icon: 'zynga-poker.png',
    sections: [
      job(
        'Zynga Poker',
        // The old page had a picture here, not a video.
        { kind: 'images', items: [{ file: 'zynga-poker-screen.jpg', alt: 'Zynga Poker' }] },
        [
          'Worked on in-game UI.',
          'Worked on game multiplayer on the client side.',
          'Worked on game analytics.',
          'Supported in-app purchases.',
          'Set up CI/CD.',
          'Worked on test coverage.',
          'Migrated C# to C++.',
        ],
        { text: 'Website', url: 'https://zyngapoker.com/' },
      ),
    ],
  },
  {
    name: 'Wheel of Fortune',
    icon: 'wheel-of-fortune.png',
    sections: [
      job(
        'Wheel Of Fortune',
        yt('eXP1ELT7rEc', 'Wheel Of Fortune'),
        ['Worked on in-game UI.', 'Worked on test coverage.', 'Worked on bug fixes.'],
        { text: 'Google Play', url: `${PLAY}com.scopely.wheeloffortune` },
      ),
    ],
  },
];
