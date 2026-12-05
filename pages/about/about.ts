import { GAMES, LINKS, LPK_CLIPS, MUSIC, SOCIALS, type IconLink } from './links.ts';
import { startRotation, stepRotation } from './rotate.ts';
import { makeWavy } from '../wavy.ts';
import { wire } from '../wire.ts';

const IMG = import.meta.glob<string>('./img/**/*.{png,gif,svg}', { eager: true, query: '?url', import: 'default' });
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

for (const a of document.querySelectorAll<HTMLAnchorElement>('a[data-link]')) {
  wire(a, LINKS[a.dataset.link as keyof typeof LINKS]);
}

function fillList(list: HTMLElement, links: readonly IconLink[]): void {
  for (const link of links) {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.className = 'btn box';
    a.title = link.label;
    const img = document.createElement('img');
    img.src = IMG[`./img/icons/${link.icon}.svg`];
    img.alt = link.label;
    a.append(img);
    wire(a, link.target);
    li.append(a);
    list.append(li);
  }
}
fillList(document.querySelector('[data-links="socials"]')!, SOCIALS);
fillList(document.querySelector('[data-links="music"]')!, MUSIC);

makeWavy();

/** Calls `tick` every `ms`, unless the visitor asked for less motion. Skipped while the tab is hidden. */
function every(ms: number, tick: () => void): void {
  if (still) return;
  setInterval(() => {
    if (!document.hidden) tick();
  }, ms);
}

// Games: three boxes, one changes every 1.5 s to a random game that is not on show. Each opens the portfolio.
const games = document.querySelector<HTMLUListElement>('.games')!;
const boxes = Array.from({ length: Math.min(3, GAMES.length) }, () => {
  const li = document.createElement('li');
  const a = document.createElement('a');
  wire(a, LINKS.portfolio);
  const img = document.createElement('img');
  img.width = 256;
  img.height = 168;
  a.append(img);
  li.append(a);
  games.append(li);
  return img;
});
const gameUrl = (g: number) => IMG[`./img/games/${GAMES[g].file}.png`];
let rotation = startRotation(boxes.length, GAMES.length);
const showGames = () =>
  rotation.shown.forEach((g, i) => {
    if (boxes[i].src.endsWith(gameUrl(g))) return;
    boxes[i].src = gameUrl(g);
    boxes[i].alt = GAMES[g].name;
  });
showGames();
// Fetch the rest now, so a box never changes to an empty frame.
GAMES.forEach((_, g) => (new Image().src = gameUrl(g)));
every(1500, () => {
  rotation = stepRotation(rotation, GAMES.length);
  showGames();
});

// Little Planet Keeper: the Little Physics clip, then the Little Keeper clip, in a loop.
const screen = document.querySelector<HTMLElement>('.clips')!;
const clips = LPK_CLIPS.map((c, i) => {
  const img = document.createElement('img');
  img.src = IMG[`./img/${c.file}.gif`];
  img.alt = c.alt;
  img.width = 228;
  img.height = 128;
  img.hidden = i > 0;
  screen.append(img);
  return img;
});
let clip = 0;
function nextClip(): void {
  setTimeout(() => {
    clips[clip].hidden = true;
    clip = (clip + 1) % clips.length;
    clips[clip].hidden = false;
    nextClip();
  }, LPK_CLIPS[clip].ms);
}
if (!still && clips.length > 1) nextClip();
