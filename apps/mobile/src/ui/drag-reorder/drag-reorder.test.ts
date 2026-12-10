import { describe, expect, it } from 'vitest';
import { gesturesById, initialListTop, moveItem, rowOffset, targetIndex } from './drag-reorder';

describe('targetIndex', () => {
  it('maps the finger to the row under it', () => {
    expect(targetIndex(100, 0, 56, 5)).toBe(1);
    expect(targetIndex(130, 20, 56, 5)).toBe(1);
    expect(targetIndex(20, 20, 56, 5)).toBe(0);
  });

  it('clamps above the first row and below the last row', () => {
    expect(targetIndex(-200, 0, 56, 5)).toBe(0);
    expect(targetIndex(10_000, 0, 56, 5)).toBe(4);
  });
});

describe('moveItem', () => {
  it('moves an item forward and backward', () => {
    expect(moveItem(['a', 'b', 'c', 'd'], 0, 2)).toEqual(['b', 'c', 'a', 'd']);
    expect(moveItem(['a', 'b', 'c', 'd'], 3, 1)).toEqual(['a', 'd', 'b', 'c']);
  });

  it('returns an equal copy when the position does not change', () => {
    const ids = ['a', 'b'];
    const moved = moveItem(ids, 1, 1);
    expect(moved).toEqual(ids);
    expect(moved).not.toBe(ids);
  });
});

describe('rowOffset', () => {
  it('shifts rows between the origin and a lower target up by one row', () => {
    expect(rowOffset(1, 0, 2, 56)).toBe(-56);
    expect(rowOffset(2, 0, 2, 56)).toBe(-56);
    expect(rowOffset(3, 0, 2, 56)).toBe(0);
  });

  it('shifts rows between a higher target and the origin down by one row', () => {
    expect(rowOffset(1, 3, 1, 56)).toBe(56);
    expect(rowOffset(2, 3, 1, 56)).toBe(56);
    expect(rowOffset(0, 3, 1, 56)).toBe(0);
  });

  it('leaves every row in place while the target is the origin', () => {
    expect(rowOffset(0, 2, 2, 56)).toBe(0);
    expect(rowOffset(3, 2, 2, 56)).toBe(0);
  });
});

describe('initialListTop', () => {
  it('places the pressed row under the finger', () => {
    expect(initialListTop(300, 2, 56, 5, 800)).toBe(300 - 2.5 * 56);
  });

  it('keeps a list that fits inside the area', () => {
    expect(initialListTop(10, 3, 56, 5, 800)).toBe(0);
    expect(initialListTop(790, 0, 56, 5, 800)).toBe(800 - 5 * 56);
  });

  it('keeps a list taller than the area covering it', () => {
    expect(initialListTop(400, 0, 56, 20, 800)).toBe(0);
    expect(initialListTop(100, 19, 56, 20, 800)).toBe(800 - 20 * 56);
  });
});

describe('gesturesById', () => {
  it('keeps the same gesture for an id when the order changes', () => {
    const cache = new Map<string, object>();
    const create = (id: string) => ({ id });
    const before = gesturesById(cache, ['a', 'b', 'c'], create);
    const after = gesturesById(cache, ['c', 'a', 'b'], create);
    expect(after.get('a')).toBe(before.get('a'));
    expect(after.get('c')).toBe(before.get('c'));
  });

  it('forgets gestures of removed ids', () => {
    const cache = new Map<string, object>();
    const create = (id: string) => ({ id });
    gesturesById(cache, ['a', 'b'], create);
    gesturesById(cache, ['b'], create);
    expect([...cache.keys()]).toEqual(['b']);
  });
});
