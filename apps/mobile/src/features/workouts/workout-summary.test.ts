import { beforeEach, describe, expect, it } from 'vitest';
import { addExercise, logWorkout } from '../../../test/fixtures';
import { createTestContext, type TestContext } from '../../../test/test-context';
import { startWorkout } from './workout-repository';
import { getWorkoutSummary } from './workout-summary';

describe('getWorkoutSummary', () => {
  let ctx: TestContext;
  let bench: string;

  beforeEach(() => {
    ctx = createTestContext();
    bench = addExercise(ctx, 'Bench Press');
  });

  it('summarizes duration, volume, completed sets and new records', () => {
    logWorkout(ctx, [{ exerciseId: bench, sets: [{ weightKg: 100, reps: 5 }] }]);
    const id = logWorkout(ctx, [{ exerciseId: bench, sets: [{ weightKg: 60, reps: 10, type: 'warmup' }, { weightKg: 105, reps: 5 }] }]);

    expect(getWorkoutSummary(ctx, id)).toEqual({
      workoutId: id,
      name: 'Workout',
      durationMs: 60_000,
      totalVolume: 525,
      completedSets: 2,
      newRecords: [{ exerciseId: bench, exerciseName: 'Bench Press', kinds: ['maxWeightKg', 'estimatedOneRepMax', 'bestSetVolume'] }],
    });
  });

  it('returns undefined for an unfinished workout', () => {
    expect(getWorkoutSummary(ctx, startWorkout(ctx))).toBeUndefined();
  });
});
