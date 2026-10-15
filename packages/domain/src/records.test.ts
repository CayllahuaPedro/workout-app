import { describe, expect, it } from 'vitest';
import { computeExerciseRecords } from './records';
import { aSession, aSet } from './test-builders';

describe('computeExerciseRecords', () => {
  it('returns null records without history', () => {
    expect(computeExerciseRecords([])).toEqual({
      maxWeightKg: null,
      estimatedOneRepMax: null,
      bestSetVolume: null,
      maxReps: null,
    });
  });

  it('takes the best value of each metric across sessions', () => {
    const records = computeExerciseRecords([
      aSession({ workoutId: 'a', sets: [aSet({ weightKg: 100, reps: 5 })] }),
      aSession({ workoutId: 'b', sets: [aSet({ weightKg: 80, reps: 12 })] }),
    ]);

    expect(records).toMatchObject({ maxWeightKg: 100, bestSetVolume: 960, maxReps: 12 });
    expect(records.estimatedOneRepMax).toBeCloseTo(116.667, 3);
  });

  it('ignores unfinished sessions', () => {
    const records = computeExerciseRecords([aSession({ finishedAt: null, sets: [aSet({ weightKg: 200 })] })]);
    expect(records.maxWeightKg).toBeNull();
  });
});
