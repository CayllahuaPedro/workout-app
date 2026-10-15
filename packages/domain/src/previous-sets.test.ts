import { describe, expect, it } from 'vitest';
import { findPreviousSets } from './previous-sets';
import { aSession, aSet } from './test-builders';

describe('findPreviousSets', () => {
  it('returns completed sets of the latest finished session in position order, warmups included', () => {
    const older = aSession({ workoutId: 'older', startedAt: 1_000, sets: [aSet({ weightKg: 50 })] });
    const latest = aSession({
      workoutId: 'latest',
      startedAt: 2_000,
      sets: [
        aSet({ position: 2, weightKg: 80, reps: 6 }),
        aSet({ position: 0, weightKg: 40, reps: 10, type: 'warmup' }),
        aSet({ position: 1, weightKg: 80, reps: 8 }),
        aSet({ position: 3, weightKg: 80, reps: 5, completedAt: null }),
      ],
    });

    expect(findPreviousSets([older, latest])).toEqual([
      { weightKg: 40, reps: 10 },
      { weightKg: 80, reps: 8 },
      { weightKg: 80, reps: 6 },
    ]);
  });

  it('ignores unfinished sessions', () => {
    expect(findPreviousSets([aSession({ finishedAt: null })])).toEqual([]);
  });
});
