import { openFolder } from './folderWindow.ts';
import { HOME_META, pageMeta } from './meta.ts';
import { DESKTOP, findPage, type Page } from './pages.ts';
import { detectMobile, readMobile, withPage } from './params.ts';
import { openPlugin } from './pluginWindow.ts';
import { openWebPage } from './webWindow.ts';
import { startWallpaper } from './wallpaper.ts';
import type { OpenWindow } from './window.ts';

const mobile = readMobile(location.search, detectMobile);
document.documentElement.classList.toggle('mobile', mobile);

const desktop = document.querySelector<HTMLElement>('#desktop')!;
const pauseWallpaper = startWallpaper();
const hrefFor = (page: string | null) => location.pathname + withPage(location.search, page);

/**
 * The open windows, bottom first, one per page. Desktop only can have several; on phones a page fills the screen and
 * opening another replaces it. The URL names only the top one (`?page=`); the whole list is in `history.state`, so Back,
 * Forward and a reload bring back the same windows, and a shared link opens its one page.
 */
let stack: { id: string; win: OpenWindow }[] = [];

interface DesktopState {
  pages: string[];
}

/** The pages the current history entry asks for, bottom first. */
function wantedPages(): Page[] {
  const top = findPage(new URLSearchParams(location.search).get('page'));
  if (!top) return [];
  const saved = (history.state as DesktopState | null)?.pages;
  if (mobile || !Array.isArray(saved) || saved.at(-1) !== top.id) return [top];
  const pages = saved.map((id) => findPage(id)).filter((p) => p !== undefined);
  return pages.filter((p, i) => pages.indexOf(p) === i);
}

function open(page: Page): OpenWindow {
  const close = () => closePage(page.id);
  const toPage = (id: string) => openPage(findPage(id)?.id ?? id);
  const win =
    page.kind === 'web'
      ? openWebPage(page, mobile, close, toPage)
      : page.kind === 'folder'
        ? openFolder(page, mobile, close, toPage, hrefFor)
        : openPlugin(page, mobile, close);
  const { root } = win.win;
  // A press anywhere on the window brings it to the top. Presses inside its iframe are caught below.
  root.addEventListener('pointerdown', () => raise(page.id), { capture: true });
  for (const frame of root.querySelectorAll('iframe')) watchFrame(frame, page.id);
  return win;
}

/**
 * Presses inside an iframe never reach this document. The site's own pages and plugins are on the same origin, so
 * their document can be listened to; this is attached again whenever the iframe loads a new document.
 */
function watchFrame(frame: HTMLIFrameElement, id: string): void {
  frame.addEventListener('load', () => {
    try {
      frame.contentWindow?.addEventListener('pointerdown', () => raise(id), { capture: true });
    } catch {
      // Another origin (a local plugin on the dev server): the focus check below still works.
    }
  });
}

// For iframes of another origin: clicking into one takes the focus from this document.
addEventListener('blur', () =>
  setTimeout(() => {
    const id = stack.find((w) => w.win.win.root.contains(document.activeElement))?.id;
    if (id) raise(id);
  }),
);

/**
 * Makes the screen match the history entry: closes the windows it no longer lists, opens the new ones, and stacks
 * them in its order. A window already open stays as it is (its iframe is not reloaded): only its layer changes.
 */
function sync(): void {
  const pages = wantedPages();
  const kept = new Map(stack.map((w) => [w.id, w.win]));
  for (const w of stack) if (!pages.includes(findPage(w.id)!)) w.win.close();
  stack = pages.map((page) => ({ id: page.id, win: kept.get(page.id) ?? open(page) }));

  stack.forEach(({ win }, i) => {
    // Layers by z-index, never by moving the element: moving an iframe in the DOM reloads it.
    win.win.root.style.zIndex = String(10 + i);
    const active = i === stack.length - 1;
    win.win.root.classList.toggle('inactive', !active);
    win.setActive?.(active);
  });
  const top = pages.at(-1);
  document.title = (top ? pageMeta(top) : HOME_META).documentTitle;
  // On phones an open page fills the screen: no need to keep painting the wallpaper behind it.
  pauseWallpaper(mobile && !!top && !(top.kind === 'web' && top.popup));
}

/**
 * Shows these pages, bottom first; phones only the last. `push` adds a history entry (opening, closing); without it
 * the entry is replaced, so bringing a window to the top does not fill the Back button. Neither reloads anything.
 */
function show(ids: string[], push: boolean): void {
  const pages = mobile ? ids.slice(-1) : ids;
  const state: DesktopState = { pages };
  const href = hrefFor(pages.at(-1) ?? null);
  if (push) history.pushState(state, '', href);
  else history.replaceState(state, '', href);
  sync();
}

const openIds = () => stack.map((w) => w.id);

/** Opens the page on top of the others, or brings it to the top if it is already open. */
function openPage(id: string): void {
  if (stack.some((w) => w.id === id)) raise(id);
  else show([...openIds(), id], true);
}

function raise(id: string): void {
  if (stack.at(-1)?.id === id) return;
  show([...openIds().filter((i) => i !== id), id], false);
}

function closePage(id: string): void {
  show(openIds().filter((i) => i !== id), true);
}

const nav = document.createElement('nav');
nav.className = 'icons';
for (const id of DESKTOP) {
  const page = findPage(id)!;
  const a = document.createElement('a');
  a.className = 'icon';
  a.href = hrefFor(page.id);
  a.draggable = false;
  const img = document.createElement('img');
  img.src = page.icon;
  img.alt = '';
  img.draggable = false;
  const label = document.createElement('span');
  label.textContent = page.title;
  a.append(img, label);
  a.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return; // new tab / window
    e.preventDefault();
    openPage(page.id);
  });
  nav.append(a);
}
desktop.append(nav);

addEventListener('popstate', sync);
sync();
