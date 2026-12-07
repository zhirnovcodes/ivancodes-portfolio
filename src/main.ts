import { openFolder } from './folderWindow.ts';
import { HOME_META, pageMeta } from './meta.ts';
import { DESKTOP, findPage } from './pages.ts';
import { detectMobile, readMobile, withPage } from './params.ts';
import { openPlugin } from './pluginWindow.ts';
import { openWebPage } from './webWindow.ts';
import { startWallpaper } from './wallpaper.ts';

const mobile = readMobile(location.search, detectMobile);
document.documentElement.classList.toggle('mobile', mobile);

const desktop = document.querySelector<HTMLElement>('#desktop')!;
const pauseWallpaper = startWallpaper();
const hrefFor = (page: string | null) => location.pathname + withPage(location.search, page);

/** The one open canvas. */
let open: { id: string; close: () => void } | undefined;

/** Makes the screen match the URL: closes what is open, opens what ?page= asks for. */
function sync(): void {
  const page = findPage(new URLSearchParams(location.search).get('page'));
  if (page?.id === open?.id) return;
  open?.close();
  open = undefined;
  document.title = (page ? pageMeta(page) : HOME_META).documentTitle;
  // On phones an open page fills the screen: no need to keep painting the wallpaper behind it.
  pauseWallpaper(mobile && !!page && !(page.kind === 'web' && page.popup));
  if (!page) return;
  const toPage = (id: string) => go(findPage(id)?.id ?? id);
  const close =
    page.kind === 'web'
      ? openWebPage(page, mobile, () => go(null), toPage)
      : page.kind === 'folder'
        ? openFolder(page, mobile, () => go(null), toPage, hrefFor)
        : openPlugin(page, mobile, () => go(null));
  open = { id: page.id, close };
}

function go(page: string | null): void {
  history.pushState(null, '', hrefFor(page));
  sync();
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
    if (open?.id !== page.id) go(page.id);
  });
  nav.append(a);
}
desktop.append(nav);

addEventListener('popstate', sync);
sync();
