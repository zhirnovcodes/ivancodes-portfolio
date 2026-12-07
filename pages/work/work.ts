import { wire } from '../wire.ts';
import { EXPERIENCE, TOPICS, projectId, type Block, type Inline, type Link, type Project, type Topic } from './projects.ts';

const IMG = import.meta.glob<string>('./img/*', { eager: true, query: '?url', import: 'default' });
const img = (file: string): string => IMG[`./img/${file}`];
const ABOUT_IMG = import.meta.glob<string>('../about/img/*.gif', { eager: true, query: '?url', import: 'default' });
const GENRE_IMG = import.meta.glob<string>('../daw/img/*.svg', { eager: true, query: '?url', import: 'default' });

const main = document.querySelector<HTMLElement>('main')!;
const strip = main.querySelector<HTMLElement>('.projects')!;
const view = main.querySelector<HTMLElement>('.view')!;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text !== undefined) e.textContent = text;
  return e;
}

/** A link elsewhere opens in a new tab; one to a page of this site, in the site's own window (pages/wire.ts). */
function link(l: Link): HTMLAnchorElement {
  const a = el('a', undefined, l.text);
  if ('page' in l) {
    wire(a, { page: l.page });
    return a;
  }
  a.href = l.url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  return a;
}

/** A 16:9 player in a sunken Win95 frame. */
function player(src: string, title: string, allow: string): HTMLElement {
  const box = el('div', 'screen');
  const frame = el('iframe');
  frame.src = src;
  frame.title = title;
  frame.allow = allow;
  frame.allowFullscreen = true;
  frame.loading = 'lazy';
  // YouTube refuses to play without knowing which site embeds it.
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  box.append(frame);
  return box;
}

const YOUTUBE_ALLOW = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';

function block(b: Block): HTMLElement {
  switch (b.kind) {
    case 'button': {
      const p = el('p', 'action');
      const a = link({ ...b, text: '' });
      a.className = 'big-button';
      a.append(el('span', 'rainbow', b.text));
      p.append(a);
      return p;
    }
    case 'soon': {
      // Not a link: nothing to go to yet.
      const p = el('p', 'action');
      const s = el('span', 'big-button soon', b.text);
      s.setAttribute('role', 'button');
      s.setAttribute('aria-disabled', 'true');
      p.append(s);
      return p;
    }
    case 'status':
      return el('p', 'status', b.text);
    case 'headline':
      return el('p', 'headline', b.text);
    case 'text': {
      const p = el('p');
      p.append(
        ...b.parts.map((part: Inline) =>
          typeof part === 'string' ? part : 'tone' in part ? el('span', part.tone, part.text) : link(part),
        ),
      );
      return p;
    }
    case 'genres': {
      const ul = el('ul', 'genres');
      for (const g of b.items) {
        const a = link({ text: '', url: g.url });
        const face = el('span', 'genre-face');
        const i = el('img');
        i.src = GENRE_IMG[`../daw/img/${g.icon}.svg`];
        i.alt = '';
        i.width = i.height = 32;
        face.append(i);
        a.append(face, el('span', 'genre-label', g.label));
        const li = el('li');
        li.append(a);
        ul.append(li);
      }
      return ul;
    }
    case 'list': {
      const ul = el('ul', 'list');
      for (const item of b.items) ul.append(el('li', undefined, item));
      return ul;
    }
    case 'youtube':
      return player(`https://www.youtube-nocookie.com/embed/${b.id}`, b.title, YOUTUBE_ALLOW);
    case 'vimeo':
      return player(`https://player.vimeo.com/video/${b.id}`, b.title, 'autoplay; fullscreen; picture-in-picture');
    case 'video': {
      const box = el('div', 'screen');
      const v = el('video');
      v.src = b.src;
      v.title = b.title;
      v.controls = true;
      v.playsInline = true;
      v.preload = 'metadata';
      box.append(v);
      return box;
    }
    case 'images': {
      const row = el('div', b.natural ? 'pictures natural' : 'pictures');
      for (const item of b.items) {
        const fig = el('figure', 'picture');
        const i = el('img');
        i.src = item.from === 'about' ? ABOUT_IMG[`../about/img/${item.file}`] : img(item.file);
        i.alt = item.alt;
        i.loading = 'lazy';
        fig.append(i);
        row.append(fig);
      }
      return row;
    }
    case 'links': {
      const p = el('p', 'links');
      b.items.forEach((item, n) => {
        if (n) p.append(' · ');
        p.append(link(item));
      });
      return p;
    }
  }
}

/** Fills the view with a project. Its old content goes, so a playing video stops. */
function show(project: Project): void {
  const article = el('article');
  for (const s of project.sections ?? []) {
    const section = el('section');
    section.append(el('h2', 'heading', s.title), ...s.blocks.map(block));
    article.append(section);
  }
  view.replaceChildren(article);
  view.scrollTop = 0;
}

const buttons: { btn: HTMLButtonElement; project: Project }[] = [];

function select(project: Project): void {
  for (const b of buttons) b.btn.setAttribute('aria-pressed', String(b.project === project));
  show(project);
}

/** A list of project buttons. */
function buttonList(projects: readonly Project[]): HTMLUListElement {
  const list = el('ul');
  for (const project of projects) {
    const li = el('li');
    const btn = el('button');
    btn.type = 'button';
    const face = el('span', 'face');
    if (project.icon) {
      const i = el('img');
      i.src = img(project.icon);
      i.alt = '';
      i.width = 44;
      i.height = 48;
      // Pixel art stays sharp; pictures are smoothed.
      if (!project.icon.endsWith('.svg')) i.className = 'photo';
      face.append(i);
    }
    btn.append(face, el('span', 'label', project.name));
    if (project.sections) {
      btn.setAttribute('aria-pressed', 'false');
      btn.addEventListener('click', () => select(project));
      buttons.push({ btn, project });
    } else {
      btn.disabled = true; // nothing to show yet
    }
    li.append(btn);
    list.append(li);
  }
  return list;
}

// Work Experience: one plain list. The others: a framed list per category.
const topic = main.dataset.topic;
if (topic === 'experience') {
  strip.classList.add('flat');
  strip.append(buttonList(EXPERIENCE));
} else {
  for (const cat of TOPICS[topic as Topic]) {
    const group = el('section', 'category');
    group.append(el('h2', undefined, cat.name), buttonList(cat.projects));
    strip.append(group);
  }
}

// Start with the project ?project= names (src/pages.ts, `project`), else the first that has something to show.
const params = new URLSearchParams(location.search);
const wanted = params.get('project');
const start = buttons.find((b) => projectId(b.project) === wanted) ?? buttons[0];
if (start) select(start.project);
// ?solo=true (src/pages.ts, `solo`): only the project, without the strip of buttons.
if (start && params.get('solo') === 'true') strip.remove();
