import { describe, expect, it } from 'vitest';
import { countingSets, isCountingSet } from './counting';
import { aSession, aSet } from './test-builders';

describe('isCountingSet', () => {
  it('counts a completed normal set', () => {
    expect(isCountingSet(aSet())).toBe(true);
  });

  it.each(['drop', 'failure'] as const)('counts a completed %s set', (type) => {
    expect(isCountingSet(aSet({ type }))).toBe(true);
  });

  it('ignores warmup sets', () => {
    expect(isCountingSet(aSet({ type: 'warmup' }))).toBe(false);
  });

  it('ignores sets that are not completed', () => {
    expect(isCountingSet(aSet({ completedAt: null }))).toBe(false);
  });

  it('ignores sets without reps', () => {
    expect(isCountingSet(aSet({ reps: null }))).toBe(false);
    expect(isCountingSet(aSet({ reps: 0 }))).toBe(false);
  });

  it('ignores sets without weight', () => {
    expect(isCountingSet(aSet({ weightKg: null }))).toBe(false);
  });

  it('counts bodyweight sets logged with zero weight', () => {
    expect(isCountingSet(aSet({ weightKg: 0 }))).toBe(true);
  });
});

describe('countingSets', () => {
  it('returns nothing for an unfinished session', () => {
    expect(countingSets(aSession({ finishedAt: null }))).toEqual([]);
  });

  it('keeps only counting sets of a finished session', () => {
    const working = aSet({ position: 1 });
    const session = aSession({ sets: [aSet({ position: 0, type: 'warmup' }), working, aSet({ position: 2, completedAt: null })] });
    expect(countingSets(session)).toEqual([working]);
  });
});
