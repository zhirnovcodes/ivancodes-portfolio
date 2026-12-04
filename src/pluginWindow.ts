import type { PluginPage } from './pages.ts';
import { pluginSrc } from './params.ts';
import { readSize } from './protocol.ts';
import { createWindow } from './window.ts';

/** A plugin that sends no size for this long gets an error message (it can still turn up later). */
const TIMEOUT_MS = 15_000;

function pluginUrl(page: PluginPage): string {
  // Dev server only: &pluginUrl=http://localhost:5290/ tries a local plugin. Removed from production builds.
  if (import.meta.env.DEV) return new URLSearchParams(location.search).get('pluginUrl') ?? page.url;
  return page.url;
}

/** Opens the plugin in an iframe. The returned function closes it and frees everything it used. */
export function openPlugin(page: PluginPage, mobile: boolean, onClose: () => void): () => void {
  const win = createWindow(page.title, mobile, onClose);
  const src = pluginSrc(pluginUrl(page), mobile, location.href);
  const origin = new URL(src).origin;

  const status = document.createElement('p');
  status.className = 'status';
  status.setAttribute('role', 'status');
  status.textContent = `Loading ${page.title}...`;

  const frame = document.createElement('iframe');
  frame.title = page.title;
  frame.allow = 'autoplay; fullscreen';
  frame.className = 'loading';
  win.body.classList.add('plugin-body');
  win.body.append(frame, status);
  win.onScale = (k) => {
    frame.style.transform = k < 1 ? `scale(${k})` : '';
  };

  const timer = setTimeout(() => {
    status.textContent = `${page.title} could not be loaded. Please try again later.`;
  }, TIMEOUT_MS);

  const onMessage = (e: MessageEvent) => {
    if (e.source !== frame.contentWindow || e.origin !== origin) return;
    const size = readSize(e.data);
    if (!size) return;
    clearTimeout(timer);
    status.remove();
    frame.classList.remove('loading');
    if (!mobile) {
      frame.style.width = `${size.width}px`;
      frame.style.height = `${size.height}px`;
      win.setContentSize({ w: size.width, h: size.height });
    }
  };
  addEventListener('message', onMessage);

  // Set before the iframe enters the page, so its history has one entry and Back works.
  frame.src = src;
  document.body.append(win.root);
  win.setContentSize({ w: 300, h: 90 });

  return () => {
    clearTimeout(timer);
    removeEventListener('message', onMessage);
    // Removing the iframe destroys its document: audio, workers, WebGL and memory go with it.
    frame.remove();
    win.destroy();
  };
}
