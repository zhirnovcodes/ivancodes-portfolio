import { centre, clamp, fitResizable, fitScale, fitWidth, type Pt, type Size } from './geometry.ts';

export interface Win {
  readonly root: HTMLElement;
  readonly body: HTMLElement;
  /** Desktop: content size in px. The window is centred until the visitor drags it. */
  setContentSize(size: Size): void;
  /** Desktop only: the scale that makes the content fit a small screen, and the body's size on screen. */
  onScale: (scale: number, body: Size) => void;
  destroy(): void;
}

/** A page's open window, as src/main.ts keeps it. */
export interface OpenWindow {
  readonly win: Win;
  /** Closes the window and frees everything it used. */
  close(): void;
  /** True when the window comes to the top, false when another one covers it. */
  setActive?(active: boolean): void;
}

export interface WinOptions {
  /** Desktop: the visitor can drag the bottom edge to change the height. The content scrolls inside. */
  resizable?: boolean;
  /**
   * Desktop, with `resizable`: the visitor can also drag the left and right edges (or the bottom right corner) to widen
   * the window, never below the content's width.
   */
  resizableWidth?: boolean;
  /** Mobile: a centred window of the content's size (scaled down if the phone is smaller), not fullscreen. */
  popup?: boolean;
  /**
   * Desktop: a button beside the X (or a double click on the title bar) fills the screen with the window, and
   * restores it. The body then gets the screen's size at scale 1, whatever the content's size.
   */
  maximizable?: boolean;
}

const CROSS =
  '<svg width="8" height="8" viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true">' +
  '<path d="M0 0h2v1h1v1h2V1h1V0h2v1H7v1H6v1H5v2h1v1h1v1h1v1H6V7H5V6H3v1H2v1H0V7h1V6h1V5h1V3H2V2H1V1H0z"/></svg>';

/** Win95's maximize glyph: a window with a thick top edge. */
const MAXIMIZE =
  '<svg width="9" height="9" viewBox="0 0 9 9" shape-rendering="crispEdges" aria-hidden="true">' +
  '<path d="M0 0h9v9H0zM1 2v6h7V2z" fill-rule="evenodd"/></svg>';
/** And restore: two such windows, one behind the other. */
const RESTORE =
  '<svg width="8" height="9" viewBox="0 0 8 9" shape-rendering="crispEdges" aria-hidden="true">' +
  '<path d="M2 0h6v6H7V2H3v1H2zM0 3h6v6H0zM1 5v3h4V5z" fill-rule="evenodd"/></svg>';

const screenSize = (): Size => ({ w: innerWidth, h: innerHeight });

/** The Windows 95 frame shared by every page. Desktop: draggable by its title bar. Mobile: fullscreen, or a fixed popup. */
export function createWindow(title: string, mobile: boolean, onClose: () => void, opts: WinOptions = {}): Win {
  const abort = new AbortController();
  const { signal } = abort;
  const resizable = !!opts.resizable && !mobile;
  const resizableWidth = resizable && !!opts.resizableWidth;
  const maximizable = !!opts.maximizable && !mobile;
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
  bar.append(caption);
  let maximized = false;
  let maxButton: HTMLButtonElement | undefined;
  if (maximizable) {
    maxButton = document.createElement('button');
    maxButton.type = 'button';
    maxButton.className = 'close maximize';
    maxButton.addEventListener('click', () => setMaximized(!maximized), { signal });
    bar.append(maxButton);
    bar.addEventListener(
      'dblclick',
      (e) => {
        if (!(e.target as Element).closest('button')) setMaximized(!maximized);
      },
      { signal },
    );
  }
  bar.append(close);
  const body = document.createElement('div');
  body.className = 'window-body';
  root.append(bar, body);

  let content: Size | undefined;
  /** The height the visitor chose by dragging the bottom edge, in screen px. */
  let wantedH: number | undefined;
  /** And the width, by dragging a side edge. */
  let wantedW: number | undefined;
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

  function setMaximized(on: boolean): void {
    maximized = on;
    root.classList.toggle('maximized', on);
    if (maxButton) {
      maxButton.innerHTML = on ? RESTORE : MAXIMIZE;
      maxButton.setAttribute('aria-label', on ? 'Restore' : 'Maximize');
    }
    // Restoring brings the window back where it was: `pos` is left alone while maximized.
    layout();
  }
  if (maxButton) setMaximized(false);

  function layout(): void {
    if (!content) return;
    const chrome = { w: root.offsetWidth - body.offsetWidth, h: root.offsetHeight - body.offsetHeight };
    if (maximized) {
      const screen = screenSize();
      const w = Math.max(screen.w - chrome.w, 1);
      const h = Math.max(screen.h - chrome.h, 1);
      body.style.width = `${w}px`;
      body.style.height = `${h}px`;
      win.onScale(1, { w, h });
      root.style.left = '0px';
      root.style.top = '0px';
      return;
    }
    let k: number;
    let h: number;
    if (resizable) ({ k, h } = fitResizable(content, chrome, screenSize(), wantedH ?? content.h));
    else {
      k = fitScale(content, chrome, screenSize());
      h = Math.round(content.h * k);
    }
    const screen = screenSize();
    const w = wantedW === undefined ? Math.round(content.w * k) : fitWidth(content, k, chrome, screen, wantedW);
    body.style.width = `${w}px`;
    body.style.height = `${h}px`;
    win.onScale(k, { w, h });
    place(dragged ? clamp(pos, winSize(), screen) : centre(winSize(), screen));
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
        if (maximized || (e.target as Element).closest('button')) return false;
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
    edge.className = 'resize-edge resize-bottom';
    edge.setAttribute('aria-hidden', 'true');
    root.append(edge);
    let from = { y: 0, h: 0 };
    drag(
      edge,
      (e) => {
        if (maximized) return false;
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

  if (resizableWidth) {
    /** A drag handle on the frame: `side` -1 is the left edge, which moves the window's left side; 1 the right. */
    const handle = (className: string, side: -1 | 1, alsoHeight: boolean) => {
      const el = document.createElement('div');
      el.className = `resize-edge ${className}`;
      el.setAttribute('aria-hidden', 'true');
      root.append(el);
      let from = { x: 0, y: 0, w: 0, h: 0, right: 0 };
      drag(
        el,
        (e) => {
          if (maximized) return false;
          from = { x: e.clientX, y: e.clientY, w: body.offsetWidth, h: body.offsetHeight, right: pos.x + root.offsetWidth };
          dragged = true;
          return true;
        },
        (e) => {
          wantedW = from.w + side * (e.clientX - from.x);
          if (alsoHeight) wantedH = from.h + e.clientY - from.y;
          layout();
          // Dragging the left edge keeps the right side where it was.
          if (side < 0) place(clamp({ x: from.right - root.offsetWidth, y: pos.y }, winSize(), screenSize()));
        },
      );
    };
    handle('resize-left', -1, false);
    handle('resize-right', 1, false);
    handle('resize-corner', 1, true);
  }
  return win;
}
