export interface Size {
  w: number;
  h: number;
}
export interface Pt {
  x: number;
  y: number;
}

/** Scale that makes `content` plus the window frame (`chrome`) fit the screen; never above 1. */
export function fitScale(content: Size, chrome: Size, screen: Size, margin = 8): number {
  const k = Math.min(
    (screen.w - chrome.w - margin * 2) / content.w,
    (screen.h - chrome.h - margin * 2) / content.h,
    1,
  );
  return Math.max(k, 0.1);
}

/**
 * A window whose height the visitor sets (web pages): the scale makes only the width fit, and the body's
 * height on screen is the wanted one, kept between `min` and what fits.
 */
export function fitResizable(content: Size, chrome: Size, screen: Size, wantedH: number, margin = 8, min = 120): { k: number; h: number } {
  const k = Math.max(Math.min((screen.w - chrome.w - margin * 2) / content.w, 1), 0.1);
  const max = Math.max(screen.h - chrome.h - margin * 2, min);
  return { k, h: Math.round(Math.min(Math.max(wantedH, min), max)) };
}

/**
 * A window whose width the visitor also sets: the body's width on screen, never below the content's own width at
 * scale `k` and never wider than fits.
 */
export function fitWidth(content: Size, k: number, chrome: Size, screen: Size, wantedW: number, margin = 8): number {
  const min = Math.round(content.w * k);
  const max = Math.max(screen.w - chrome.w - margin * 2, min);
  return Math.round(Math.min(Math.max(wantedW, min), max));
}

export const centre =(win: Size, screen: Size): Pt =>
  clamp({ x: (screen.w - win.w) / 2, y: (screen.h - win.h) / 2 }, win, screen);

/**
 * Keeps the title bar reachable: never above the top, and at least `keep` px of the window
 * stay on screen. `keep` is wider than the X button, so there is always something to grab.
 */
export function clamp(p: Pt, win: Size, screen: Size, keep = 60): Pt {
  return {
    x: Math.round(Math.min(Math.max(p.x, keep - win.w), screen.w - keep)),
    y: Math.round(Math.max(0, Math.min(p.y, screen.h - 32))),
  };
}
