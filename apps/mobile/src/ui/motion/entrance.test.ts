import { describe, expect, it } from 'vitest';
import { entranceFor, MOTION } from './entrance';

describe('entranceFor', () => {
  it('cascades the first rows with a stagger right after mount', () => {
    expect(entranceFor({ index: 0, msSinceMount: 0, animateNew: true })).toEqual({ kind: 'cascade', delayMs: 0 });
    expect(entranceFor({ index: 3, msSinceMount: 0, animateNew: false })).toEqual({ kind: 'cascade', delayMs: 120 });
  });

  it('does not animate rows past the cascade cap', () => {
    expect(entranceFor({ index: 10, msSinceMount: 0, animateNew: true })).toBeNull();
  });

  it('starts the last cascaded row within 400 ms', () => {
    const last = entranceFor({ index: MOTION.maxCascadeItems - 1, msSinceMount: 0, animateNew: true });
    expect(last).toEqual({ kind: 'cascade', delayMs: 360 });
  });

  it('springs in rows added after the cascade window only when asked', () => {
    expect(entranceFor({ index: 2, msSinceMount: 1000, animateNew: true })).toEqual({ kind: 'spring' });
    expect(entranceFor({ index: 2, msSinceMount: 1000, animateNew: false })).toBeNull();
  });
});
