import { wire } from '../wire.ts';
import { PAGES, PDF } from './pages.ts';

const IMG = import.meta.glob<string>('./img/*.webp', { eager: true, query: '?url', import: 'default' });

const download = document.querySelector<HTMLAnchorElement>('.download')!;
download.href = PDF;
wire(document.querySelector<HTMLAnchorElement>('.about')!, { page: 'AboutMe' });

// Each page of the PDF as a picture (scripts/make-cv.py), with its links laid over it where the PDF has them.
const view = document.querySelector<HTMLElement>('.view')!;
PAGES.forEach((p, n) => {
  const sheet = document.createElement('figure');
  sheet.className = 'sheet';
  const img = document.createElement('img');
  img.src = IMG[`./img/${p.file}`];
  img.width = p.width;
  img.height = p.height;
  img.alt = n === 0 ? 'Ivan Zhirnov, Software Engineer: CV' : `CV, page ${n + 1}`;
  sheet.append(img);
  for (const l of p.links) {
    const a = document.createElement('a');
    a.className = 'hotspot';
    wire(a, { url: l.url });
    a.setAttribute('aria-label', l.url);
    a.style.left = `${l.x * 100}%`;
    a.style.top = `${l.y * 100}%`;
    a.style.width = `${l.w * 100}%`;
    a.style.height = `${l.h * 100}%`;
    sheet.append(a);
  }
  view.append(sheet);
});
