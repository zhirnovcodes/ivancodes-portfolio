import type { WebPage } from './pages.ts';
import { pluginSrc } from './params.ts';
import { readOpen } from './protocol.ts';
import { createWindow, type OpenWindow } from './window.ts';

/**
 * Opens one of this repo's HTML pages in an iframe. `onOpen` gets the id of another site page the page links to.
 */
export function openWebPage(page: WebPage, mobile: boolean, onClose: () => void, onOpen: (id: string) => void): OpenWindow {
  const win = createWindow(page.title, mobile, onClose, {
    resizable: !page.popup,
    popup: page.popup,
    maximizable: page.maximizable,
    // A page that lays itself out for any width when maximized can be widened by hand too.
    resizableWidth: page.maximizable,
  });
  const frame = document.createElement('iframe');
  frame.title = page.title;
  frame.className = 'web';
  win.body.append(frame);
  win.onScale = (k, body) => {
    // Scaled down only when the screen is narrower than the page; the height is the window's, unscaled.
    // Maximized, the page gets the whole width of the window.
    frame.style.width = `${Math.round(body.w / k)}px`;
    frame.style.height = `${Math.round(body.h / k)}px`;
    frame.style.transform = k < 1 ? `scale(${k})` : '';
  };

  const onMessage = (e: MessageEvent) => {
    if (e.source !== frame.contentWindow || e.origin !== location.origin) return;
    const id = readOpen(e.data);
    if (id) onOpen(id);
  };
  addEventListener('message', onMessage);

  // Set before the iframe enters the page, so its history has one entry and Back works.
  const src = new URL(pluginSrc(page.url, mobile, location.href));
  if (page.project) src.searchParams.set('project', page.project);
  if (page.solo) src.searchParams.set('solo', 'true');
  frame.src = src.href;
  document.body.append(win.root);
  win.setContentSize({ w: page.width, h: page.height });

  return {
    win,
    close() {
      removeEventListener('message', onMessage);
      frame.remove();
      win.destroy();
    },
  };
}
