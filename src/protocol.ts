/** Plugin → site message, see docs/plugins.md. */
export interface PluginSize {
  width: number;
  height: number;
}

const MAX = 10_000;
const ok = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 1 && n <= MAX;

/** The size in a `{ type: 'ivancodes:size', width, height }` message, or undefined for anything else. */
export function readSize(data: unknown): PluginSize | undefined {
  if (typeof data !== 'object' || data === null) return undefined;
  const m = data as Record<string, unknown>;
  if (m.type !== 'ivancodes:size' || !ok(m.width) || !ok(m.height)) return undefined;
  return { width: Math.ceil(m.width), height: Math.ceil(m.height) };
}

/**
 * Site → plugin: `{ type: 'ivancodes:active', active }`. False while another window covers the plugin's; it can then
 * pause what only matters while it is seen (visuals), as when the browser is in the background. Sent once the plugin
 * has sent its size, and on every change.
 */
export const activeMessage = (active: boolean) => ({ type: 'ivancodes:active', active }) as const;

/** Web page → site: `{ type: 'ivancodes:open', page }` asks the site to open another of its pages. */
export function readOpen(data: unknown): string | undefined {
  if (typeof data !== 'object' || data === null) return undefined;
  const m = data as Record<string, unknown>;
  return m.type === 'ivancodes:open' && typeof m.page === 'string' && m.page.length <= 100 ? m.page : undefined;
}
