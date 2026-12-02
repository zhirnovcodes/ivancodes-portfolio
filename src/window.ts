import { centre, clamp, fitScale, type Pt, type Size } from './geometry.ts';

export interface Win {
  readonly root: HTMLElement;
  readonly body: HTMLElement;
  /** Desktop: content size in px. The window is centred until the visitor drags it. */
  setContentSize(size: Size): void;
  /** Called with the scale that makes the content fit a small screen (desktop only). */
  onScale: (scale: number) => void;
  destroy(): void;
}

const CROSS =
  '<svg width="8" height="8" viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true">' +
  '<path d="M0 0h2v1h1v1h2V1h1V0h2v1H7v1H6v1H5v2h1v1h1v1h1v1H6V7H5V6H3v1H2v1H0V7h1V6h1V5h1V3H2V2H1V1H0z"/></svg>';

const screenSize = (): Size => ({ w: innerWidth, h: innerHeight });

/** The Windows 95 frame shared by every page. Desktop: draggable by its title bar. Mobile: fullscreen. */
export function createWindow(title: string, mobile: boolean, onClose: () => void): Win {
  const abort = new AbortController();
  const { signal } = abort;

  const root = document.createElement('section');
  root.className = 'window';
  root.setAttribute('aria-label', title);
  const bar = document.createElement('div');
  bar.className = 'titlebar';
  const caption = document.createElement('h2');
  caption.textContent = title;
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'close';
  close.setAttribute('aria-label', 'Close');
  close.innerHTML = CROSS;
  close.addEventListener('click', onClose, { signal });
  bar.append(caption, close);
  const body = document.createElement('div');
  body.className = 'window-body';
  root.append(bar, body);

  let content: Size | undefined;
  let pos: Pt = { x: 0, y: 0 };
  let dragged = false;

  const winSize = (): Size => ({ w: root.offsetWidth, h: root.offsetHeight });
  const place = (p: Pt) => {
    pos = p;
    root.style.left = `${p.x}px`;
    root.style.top = `${p.y}px`;
  };

  const win: Win = {
    root,
    body,
    onScale: () => {},
    setContentSize(size) {
      content = size;
      if (!mobile) layout();
    },
    destroy() {
      abort.abort();
      root.remove();
    },
  };

  function layout(): void {
    if (!content) return;
    const chrome = { w: root.offsetWidth - body.offsetWidth, h: root.offsetHeight - body.offsetHeight };
    const k = fitScale(content, chrome, screenSize());
    body.style.width = `${Math.round(content.w * k)}px`;
    body.style.height = `${Math.round(content.h * k)}px`;
    win.onScale(k);
    place(dragged ? clamp(pos, winSize(), screenSize()) : centre(winSize(), screenSize()));
  }

  if (!mobile) {
    addEventListener('resize', layout, { signal });
    let grab: Pt | undefined;
    const drop = () => {
      grab = undefined;
      root.classList.remove('dragging');
    };
    bar.addEventListener(
      'pointerdown',
      (e) => {
        if (e.button !== 0 || close.contains(e.target as Node)) return;
        grab = { x: e.clientX - pos.x, y: e.clientY - pos.y };
        bar.setPointerCapture(e.pointerId);
        root.classList.add('dragging');
      },
      { signal },
    );
    bar.addEventListener(
      'pointermove',
      (e) => {
        if (!grab) return;
        dragged = true;
        place(clamp({ x: e.clientX - grab.x, y: e.clientY - grab.y }, winSize(), screenSize()));
      },
      { signal },
    );
    bar.addEventListener('pointerup', drop, { signal });
    bar.addEventListener('lostpointercapture', drop, { signal });
  }
  return win;
}
