/** Which items the boxes show, and which box changes next. */
export interface Rotation {
  shown: number[];
  slot: number;
}

/** The first boxes get distinct random items. */
export function startRotation(slots: number, items: number, rand: () => number = Math.random): Rotation {
  const shown: number[] = [];
  for (let i = 0; i < Math.min(slots, items); i++) shown.push(pick(shown, items, rand));
  return { shown, slot: 0 };
}

/**
 * One step: the next box, in turn, shows a random item that no box shows now.
 * With no more items than boxes nothing changes.
 */
export function stepRotation(r: Rotation, items: number, rand: () => number = Math.random): Rotation {
  if (items <= r.shown.length) return r;
  const shown = r.shown.slice();
  shown[r.slot] = pick(r.shown, items, rand);
  return { shown, slot: (r.slot + 1) % shown.length };
}

function pick(taken: readonly number[], items: number, rand: () => number): number {
  const free = Array.from({ length: items }, (_, i) => i).filter((i) => !taken.includes(i));
  return free[Math.min(Math.floor(rand() * free.length), free.length - 1)];
}
