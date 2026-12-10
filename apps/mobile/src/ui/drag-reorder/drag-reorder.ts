export const ROW_HEIGHT = 56;
export const MOVE_MS = 150;

function clamp(value: number, min: number, max: number) {
  'worklet';
  return Math.min(Math.max(value, min), max);
}

export function targetIndex(fingerY: number, listTop: number, rowHeight: number, count: number) {
  'worklet';
  return clamp(Math.floor((fingerY - listTop) / rowHeight), 0, count - 1);
}

export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  const next = [...items];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved!);
  return next;
}

export function gesturesById<T>(cache: Map<string, T>, ids: readonly string[], create: (id: string) => T): Map<string, T> {
  for (const id of cache.keys()) if (!ids.includes(id)) cache.delete(id);
  for (const id of ids) if (!cache.has(id)) cache.set(id, create(id));
  return cache;
}

export function rowOffset(index: number, from: number, to: number, rowHeight: number) {
  'worklet';
  if (from < to && index > from && index <= to) return -rowHeight;
  if (from > to && index >= to && index < from) return rowHeight;
  return 0;
}

export function initialListTop(fingerY: number, index: number, rowHeight: number, count: number, height: number) {
  'worklet';
  const overflow = height - count * rowHeight;
  return clamp(fingerY - (index + 0.5) * rowHeight, Math.min(0, overflow), Math.max(0, overflow));
}
