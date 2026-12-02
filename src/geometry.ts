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

export const centre = (win: Size, screen: Size): Pt =>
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
