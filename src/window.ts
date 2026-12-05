import { centre, clamp, fitResizable, fitScale, type Pt, type Size } from './geometry.ts';

export interface Win {
  readonly root: HTMLElement;
  readonly body: HTMLElement;
  /** Desktop: content size in px. The window is centred until the visitor drags it. */
  setContentSize(size: Size): void;
  /** Desktop only: the scale that makes the content fit a small screen, and the body's size on screen. */
  onScale: (scale: number, body: Size) => void;
  destroy(): void;
}

export interface WinOptions {
  /** Desktop: the visitor can drag the bottom edge to change the height. The content scrolls inside. */
  resizable?: boolean;
  /** Mobile: a centred window of the content's size (scaled down if the phone is smaller), not fullscreen. */
  popup?: boolean;
}

const CROSS =
  '<svg width="8" height="8" viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true">' +
  '<path d="M0 0h2v1h1v1h2V1h1V0h2v1H7v1H6v1H5v2h1v1h1v1h1v1H6V7H5V6H3v1H2v1H0V7h1V6h1V5h1V3H2V2H1V1H0z"/></svg>';

const screenSize = (): Size => ({ w: innerWidth, h: innerHeight });

/** The Windows 95 frame shared by every page. Desktop: draggable by its title bar. Mobile: fullscreen, or a fixed popup. */
export function createWindow(title: string, mobile: boolean, onClose: () => void, opts: WinOptions = {}): Win {
  const abort = new AbortController();
  const { signal } = abort;
  const resizable = !!opts.resizable && !mobile;
  /** Sized from its content and placed by `layout`; only mobile fullscreen windows are left to the CSS. */
  const sized = !mobile || !!opts.popup;

  const root = document.createElement('section');
  root.className = opts.popup ? 'window popup' : 'window';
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
  /** The height the visitor chose by dragging the bottom edge, in screen px. */
  let wantedH: number | undefined;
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
      if (sized) layout();
    },
    destroy() {
      abort.abort();
      root.remove();
    },
  };

  function layout(): void {
    if (!content) return;
    const chrome = { w: root.offsetWidth - body.offsetWidth, h: root.offsetHeight - body.offsetHeight };
    let k: number;
    let h: number;
    if (resizable) ({ k, h } = fitResizable(content, chrome, screenSize(), wantedH ?? content.h));
    else {
      k = fitScale(content, chrome, screenSize());
      h = Math.round(content.h * k);
    }
    const w = Math.round(content.w * k);
    body.style.width = `${w}px`;
    body.style.height = `${h}px`;
    win.onScale(k, { w, h });
    place(dragged ? clamp(pos, winSize(), screenSize()) : centre(winSize(), screenSize()));
  }

  /** Pointer drags on `handle`: `start` gets the pointer, `move` each new one. */
  function drag(handle: HTMLElement, start: (e: PointerEvent) => boolean, move: (e: PointerEvent) => void): void {
    let active = false;
    const drop = () => {
      active = false;
      root.classList.remove('dragging');
    };
    handle.addEventListener(
      'pointerdown',
      (e) => {
        if (e.button !== 0 || !start(e)) return;
        active = true;
        handle.setPointerCapture(e.pointerId);
        root.classList.add('dragging');
      },
      { signal },
    );
    handle.addEventListener('pointermove', (e) => active && move(e), { signal });
    handle.addEventListener('pointerup', drop, { signal });
    handle.addEventListener('lostpointercapture', drop, { signal });
  }

  if (sized && mobile) {
    // Only a change of width (turning the phone): the on-screen keyboard can change the height, and the popup must
    // not shrink while the visitor types.
    let width = innerWidth;
    addEventListener(
      'resize',
      () => {
        if (innerWidth === width) return;
        width = innerWidth;
        layout();
      },
      { signal },
    );
  }

  if (!mobile) {
    addEventListener('resize', layout, { signal });
    let grab: Pt = { x: 0, y: 0 };
    drag(
      bar,
      (e) => {
        if (close.contains(e.target as Node)) return false;
        grab = { x: e.clientX - pos.x, y: e.clientY - pos.y };
        return true;
      },
      (e) => {
        dragged = true;
        place(clamp({ x: e.clientX - grab.x, y: e.clientY - grab.y }, winSize(), screenSize()));
      },
    );
  }

  if (resizable) {
    root.classList.add('resizable');
    const edge = document.createElement('div');
    edge.className = 'resize-edge';
    edge.setAttribute('aria-hidden', 'true');
    root.append(edge);
    let from = { y: 0, h: 0 };
    drag(
      edge,
      (e) => {
        from = { y: e.clientY, h: body.offsetHeight };
        dragged = true; // the top stays where it is while the bottom moves
        return true;
      },
      (e) => {
        wantedH = from.h + e.clientY - from.y;
        layout();
      },
    );
  }
  return win;
}
