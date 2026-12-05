import dawGif from '../about/img/daw.gif'; // The same file as About Me's, so the browser loads it once.
import { GENRES, LINKS, presetUrl } from './links.ts';
import { wire } from '../wire.ts';

const IMG = import.meta.glob<string>('./img/*.svg', { eager: true, query: '?url', import: 'default' });

document.querySelector<HTMLImageElement>('.screen img')!.src = dawGif;

for (const a of document.querySelectorAll<HTMLAnchorElement>('a[data-link]')) {
  wire(a, LINKS[a.dataset.link as keyof typeof LINKS]);
}

const list = document.querySelector<HTMLUListElement>('.genres')!;
for (const g of GENRES) {
  const li = document.createElement('li');
  const a = document.createElement('a');
  const btn = document.createElement('span');
  btn.className = 'btn';
  const img = document.createElement('img');
  img.src = IMG[`./img/${g.icon}.svg`];
  img.alt = '';
  img.width = img.height = 32;
  btn.append(img);
  const label = document.createElement('span');
  label.className = 'label';
  label.textContent = g.label;
  a.append(btn, label);
  wire(a, { url: presetUrl(g.preset) });
  li.append(a);
  list.append(li);
}
