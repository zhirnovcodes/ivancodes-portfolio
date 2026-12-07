import type { FolderPage } from './pages.ts';
import { createWindow, type OpenWindow } from './window.ts';

/**
 * Opens a folder: a small fixed window of icons, each a link to another site page. `onOpen` gets that page's id;
 * `href` gives the link's address, so a middle click or Ctrl+click still opens it in a new tab.
 * Opening one leaves the folder open, under the new window.
 */
export function openFolder(
  page: FolderPage,
  mobile: boolean,
  onClose: () => void,
  onOpen: (id: string) => void,
  href: (id: string) => string,
): OpenWindow {
  const win = createWindow(page.title, mobile, onClose, { popup: true });
  win.root.classList.add('folder');
  const list = document.createElement('nav');
  list.className = 'icons folder-icons';
  for (const item of page.items) {
    const a = document.createElement('a');
    a.className = 'icon';
    a.href = href(item.page);
    a.draggable = false;
    const img = document.createElement('img');
    img.src = item.icon;
    img.alt = '';
    img.draggable = false;
    const label = document.createElement('span');
    label.textContent = item.label;
    a.append(img, label);
    a.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return; // new tab / window
      e.preventDefault();
      onOpen(item.page);
    });
    list.append(a);
  }
  win.body.append(list);
  document.body.append(win.root);
  // The icons decide the size; the window only scales down on a screen too small for them.
  win.setContentSize({ w: list.offsetWidth, h: list.offsetHeight });
  return { win, close: () => win.destroy() };
}
