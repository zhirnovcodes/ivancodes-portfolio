/**
 * What I'm Working On and Work Experience: the project buttons of each page, by category (Work Experience has none), in
 * this order (docs/Design/My Projects), and what each shows in the white view. The text comes from the old portfolio
 * (zhirnovcodes.github.io/IvanCodesPortfolio: working-on.html, freelance.html, projects.html, projects-non-game.html), in the same order:
 * heading, status, video, text, lists, pictures, links.
 */

import { MUSIC } from '../about/links.ts';
import { GENRES, LINKS as DAW_LINKS, presetUrl } from '../daw/links.ts';

/** A link: `url` anywhere else, in a new tab; `page` a page of this site (`?page=<id>`), in the site's own window. */
export type Link = { text: string; url: string } | { text: string; page: string };

/** A paragraph: plain text, with links and coloured words in it (`tag`: dark yellow, `warn`: red). */
export type Inline = string | Link | { text: string; tone: 'tag' | 'warn' };

export type Block =
  | { kind: 'status'; text: string }
  /** A blue line in bigger type. */
  | { kind: 'headline'; text: string }
  /** Let's Make Music's genre buttons: `icon` is a file in pages/daw/img/, without .svg. */
  | { kind: 'genres'; items: readonly { label: string; icon: string; url: string }[] }
  /** A big raised Win95 button with rainbow text: a link that stands out, such as where to get the project. */
  | ({ kind: 'button' } & Link)
  /** The same button greyed out: something not out yet, such as a plugin's VST version. */
  | { kind: 'soon'; text: string }
  | { kind: 'text'; parts: readonly Inline[] }
  | { kind: 'list'; items: readonly string[] }
  /** A YouTube video, played in the page (youtube-nocookie.com). */
  | { kind: 'youtube'; id: string; title: string }
  | { kind: 'vimeo'; id: string; title: string }
  /** A video file. */
  | { kind: 'video'; src: string; title: string }
  /**
   * Pictures in pages/work/img/, side by side when there is room. `from: 'about'`: a file of About Me's
   * (pages/about/img/), so the browser loads it once for both. `natural`: never stretched past their own size,
   * centred (screenshots of plugins, sharp only at 1:1).
   */
  | { kind: 'images'; items: readonly { file: string; alt: string; from?: 'about' }[]; natural?: true }
  /** A row of links, separated by dots. */
  | { kind: 'links'; items: readonly Link[] };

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

/** Let's Make Music's note on IvanDAW, word for word, with its colours (pages/daw/). */
const DAW_NOTE: Block = {
  kind: 'text',
  parts: [
    { text: 'Note', tone: 'tag' },
    ': the current version runs best in a ',
    { text: 'desktop browser', tone: 'warn' },
    '. The mobile version is a bit laggy and has fewer features (we’re working on it).',
  ],
};

/** The DAW popup of this site (pages/daw/), opened in the site's window. */
const MORE_ABOUT_DAW: Link = { text: 'More about DAW', page: 'daw' };

/**
 * A VST plugin, always in this order: name, the big button to its IvanDAW preset, the greyed VST button, the DAW note,
 * a one-paragraph summary, its picture, the full description, then GitHub (when it is open source) and the DAW page.
 */
function plugin(p: {
  title: string;
  preset: string;
  summary: readonly Inline[];
  picture: { file: string; alt: string };
  description: readonly Block[];
  github?: string;
}): Section {
  return {
    title: p.title,
    blocks: [
      { kind: 'button', text: 'TRY IT OUT ON MY DAW!', url: presetUrl(p.preset) },
      { kind: 'soon', text: 'VST version incoming' },
      DAW_NOTE,
      { kind: 'text', parts: p.summary },
      { kind: 'images', items: [p.picture], natural: true },
      ...p.description,
      {
        kind: 'links',
        items: [...(p.github ? [{ text: 'GitHub', url: p.github }] : []), MORE_ABOUT_DAW],
      },
    ],
  };
}

const text = (...parts: Inline[]): Block => ({ kind: 'text', parts });
const list = (...items: string[]): Block => ({ kind: 'list', items });

const BEATALITY = plugin({
  title: 'Beatality',
  preset: 'beatalityonly',
  summary: [
    'Beatality is a randomized slice sequencer for drum and percussion loops. It cuts your loops into beat-length ' +
      'slices and keeps shuffling them, so the groove never repeats itself but never falls off the beat.',
  ],
  picture: { file: 'beatality.png', alt: 'Beatality: green panels for the loop, effects, samples, chaos and beat repeat' },
  description: [
    text(
      'It splits your loops into equal beat-length slices and plays them back in a randomly generated sequence, so the ' +
        'groove keeps changing but always stays on the beat. Set the loop length and the slice size, press Randomize ' +
        'Sequence, and you have a new beat.',
    ),
    text('It can apply effects to each slice:'),
    list(
      'Seven effects: Delay, Reverb, Reverse, Filter, Flanger, Trance and Shift, each with its own strength and ' +
        'chance to play, and a global amount over all of them.',
      'Beat Repeat: repeats a slice in smaller and smaller pieces, on the loop parts you choose.',
    ),
    text(
      'Load several loops at once and mix them: every sample has its own volume, pan, start and length, and can be ' +
        'warped to the project’s tempo.',
    ),
    text(
      'In ',
      { text: 'Chaos', tone: 'tag' },
      ' mode you can randomize the sequence and the effects using rules you set, such as when to roll (every note, ' +
        'loop, slice or beat) and which groups to change. The result is an endlessly generating, versatile beat.',
    ),
    text(
      'Try it alone, or ',
      { text: 'with some other instruments', url: presetUrl('axolotl') },
      ' in my custom DAW.',
    ),
  ],
});

const BRIMSTONE_BASS = plugin({
  title: 'Brimstone Bass',
  preset: 'brimstonebass',
  summary: [
    'Brimstone Bass is a bass generator: play MIDI notes and get a deep stereo bass. Its samples are taken from an ' +
      'old Casio synth, and it looks like a little digital pet in an egg-shaped toy.',
  ],
  picture: { file: 'brimstone-bass.png', alt: 'Brimstone Bass: a red egg-shaped toy with orange knobs and a little devil on its screen' },
  description: [
    text(
      'Two sample oscillators play the preloaded samples, each with its own envelope. The low end, below 120 Hz, stays ' +
        'mono and dry, so the bass stays tight on any speaker; unison, effects and panning apply only to the highs.',
    ),
    text('Main features:'),
    list(
      'Two oscillators: sample players with preloaded samples, each with its own volume, pitch and detune.',
      'An ADSR envelope for each oscillator.',
      'A low-pass filter.',
      'Reverb and delay.',
      'Unison and detune, for a wide sound.',
      'Three LFOs, to move the sound over time.',
    ),
    text('Axolotl Pad is its sister plugin: the same egg, made for pads.'),
  ],
});

const AXOLOTL_PAD = plugin({
  title: 'Axolotl Pad',
  preset: 'axolotl',
  summary: [
    'Axolotl Pad is a pad generator: play MIDI notes, up to eight at once, and get a soft, wide stereo pad. Its ' +
      'samples are taken from an old Casio synth, and it looks like a little digital pet in an egg-shaped toy.',
  ],
  picture: { file: 'axolotl-pad.png', alt: 'Axolotl Pad: a pink egg-shaped toy with pink knobs and an axolotl on its screen' },
  description: [
    text(
      'Two looped sample oscillators play the preloaded samples. Each has its own amp envelope and unison, and its own ' +
        'chain of delay, reverb and filter, in the order you choose. The LFOs can move any of 30 parameters, so the pad ' +
        'keeps breathing while you hold a chord.',
    ),
    text('Main features:'),
    list(
      'Two oscillators: sample players with preloaded samples.',
      'A morph filter.',
      'Reverb and delay.',
      'Detune and unison.',
      'An envelope for each oscillator.',
      'Three LFOs.',
    ),
    text('Brimstone Bass is its sister plugin: the same egg, made for bass.'),
  ],
});

const BANANA_CHORDS = plugin({
  title: 'Banana Chords',
  preset: 'axolotl',
  summary: [
    'Banana Chords is a free, open-source pseudo-random chord sequence generator. It needs no input: pick a key and a ' +
      'scale, and it plays a looping chord progression as MIDI notes, locked to your DAW’s beat.',
  ],
  picture: { file: 'banana-chords.png', alt: 'Banana Chords: sliders for loop, length, density and drift, a Shuffle button and a keyboard' },
  description: [
    { kind: 'headline', text: 'How the chords are made' },
    text(
      'Purely random chords sound like noise, so Banana Chords uses its own ',
      {
        text: 'chord generation algorithm',
        url: 'https://github.com/zhirnovcodes/banana-chords/blob/master/docs/chords-generator.md',
      },
      '. First it lists every voicing that fits the settings: notes from the scale, inside the octave range, spaced as ' +
        'the density allows. Then it picks the chords one by one, each among those allowed after the one before, ' +
        'weighted by how the root moves, how many notes the two chords share and how smoothly each voice moves to the next.',
    ),
    text(
      'There are no hard-coded major or minor rules, only scale steps and semitones, so it works with any of its 20 ' +
        'scales: modes, pentatonics, harmonic minor and more exotic ones. The loop plays the same chords until you press ' +
        'Shuffle, and going back to a setting you had brings its chords back. It all runs on the audio thread without ' +
        'allocating memory.',
    ),
    { kind: 'headline', text: 'What’s on the panel' },
    list(
      'Note and Scale: the key and one of 20 scales.',
      'Loop: the length of the progression, 1 to 32 beats.',
      'Len: the shortest and longest chord, in beats.',
      'Density: how close the notes of a chord sit, from wide open voicings to neighbouring scale notes.',
      'Drift: moves chord changes off the grid, a little early or late, so the progression feels played by hand.',
      'Notes: how many notes in each chord, 1 to 6.',
      'The keyboard: the range of octaves the chords stay in.',
      'Shuffle: a new progression.',
    ),
  ],
  github: 'https://github.com/zhirnovcodes/banana-chords',
});

const CHOCO_ARPEGIO = plugin({
  title: 'Choco Arpegio',
  preset: 'brimstonebass',
  summary: [
    'Choco Arpegio is a free, open-source arpeggiator. Hold a note or a chord, and it plays a generated, looping ' +
      'sequence of its notes, locked to your DAW’s beat.',
  ],
  picture: { file: 'choco-arpegio.png', alt: 'Choco Arpegio: a chocolate-brown panel with loop, length, swing and sustain sliders' },
  description: [
    text(
      'Note lengths, swing, sustain and which note comes next all come from random sequences. Notes follow one of 15 ' +
        'arpeggio patterns (up, down, converging, Alberti bass, a random walk and more), chosen at random, so the ' +
        'result sounds like a part, not noise. It plays only the notes you hold, at their own pitch and velocity, and ' +
        'a chord played a little late still lands on the beat.',
    ),
    { kind: 'headline', text: 'What’s on the panel' },
    list(
      'Loop: the length of the sequence, from a quarter of a beat to 32 beats.',
      'Len: the shortest and longest note.',
      'Swn (swing): pushes notes off the grid, by straight or triplet steps, so they stay musical.',
      'Rng: how far notes may jump away from the pattern.',
      'Sus: how long each note sounds; Legato makes every note fill its place.',
      'Rtrg: starts the sequence again on each new chord.',
      'Shuffle: rolls new sequences.',
    ),
    { kind: 'headline', text: 'Chaos' },
    text(
      { text: 'Chaos', tone: 'tag' },
      ' randomizes the settings themselves: by the button, or on its own on every new chord, every few beats or every ' +
        'few loops. You choose what it may change (note lengths, swing, sustain, Rng, even how often it rolls) and how ' +
        'wild it gets. Leave it running and the arpeggio keeps turning into something new.',
    ),
  ],
  github: 'https://github.com/zhirnovcodes/choko-arpegio',
});

/** Ivamp, the player of the My Music window (docs/plugins.md), with the V91 links of About Me (pages/about/links.ts). */
const V91_PLAYER: Section = {
  title: 'V91 Player (Ivamp)',
  blocks: [
    { kind: 'button', text: 'Listen to V91', page: 'MyMusic' },
    text(
      'Ivamp is the music player I made for my tracks as V91, an electronic music producer with a unique retro style. ' +
        'It opens right here on the site, in the My Music window.',
    ),
    {
      kind: 'images',
      items: [{ file: 'v91-player.png', alt: 'Ivamp: a silver music player with a visualizer and a playlist of V91 tracks' }],
      natural: true,
    },
    text(
      'It looks like the desktop players I grew up with: play, pause, stop and skip buttons, a seek bar, a volume slider ' +
        'and a line of news scrolling across the display.',
    ),
    text(
      'In the middle, the music comes alive: the visuals are drawn by ',
      { text: 'Butterchurn', url: 'https://github.com/jberg/butterchurn' },
      ', a WebGL version of the classic MilkDrop visualizer. Step through its presets or let it pick a random one, and ' +
        'open them full screen.',
    ),
    {
      kind: 'links',
      items: [
        { text: 'Open the player', page: 'MyMusic' },
        // YouTube, Bandcamp, SoundCloud, Spotify, Apple Music.
        ...MUSIC.slice(0, 5).flatMap((m) => ('url' in m.target ? [{ text: m.label, url: m.target.url }] : [])),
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
    // Natural: a maximized or widened window would stretch the small GIF and blur its pixels.
    {
      kind: 'images',
      items: [{ file: 'daw.gif', from: 'about', alt: 'IvanDAW: synth windows on a teal desktop' }],
      natural: true,
    },
    {
      kind: 'text',
      parts: ['Select a genre you like, or start with an ', { text: 'empty project', url: DAW_LINKS.emptyProject.url }],
    },
    { kind: 'genres', items: GENRES.map((g) => ({ label: g.label, icon: g.icon, url: presetUrl(g.preset) })) },
    DAW_NOTE,
  ],
};

export const TOPICS: Record<Topic, readonly Category[]> = {
  music: [
    { name: 'DAW', projects: [{ name: 'DAW', icon: 'daw.svg', sections: [DAW] }] },
    {
      name: 'VST',
      projects: [
        { name: 'Beatality', icon: 'beatality.svg', sections: [BEATALITY] },
        { name: 'Brimstone Bass', icon: 'brimstone-bass.svg', sections: [BRIMSTONE_BASS] },
        { name: 'Axolotl Pad', icon: 'axolotl-pad.svg', sections: [AXOLOTL_PAD] },
        { name: 'Banana Chords', icon: 'banana-chords.svg', sections: [BANANA_CHORDS] },
        { name: 'Choco Arpegio', icon: 'choco-arpegio.svg', sections: [CHOCO_ARPEGIO] },
      ],
    },
    {
      name: 'Other',
      projects: [
        { name: 'Music Hands', icon: 'music-hands.svg', sections: [MUSIC_HANDS] },
        { name: 'Volca Metronome', icon: 'volca-metronome.svg', sections: [VOLCA_METRONOME] },
        { name: 'V91 Player', icon: 'v91-player.svg', sections: [V91_PLAYER] },
      ],
    },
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
