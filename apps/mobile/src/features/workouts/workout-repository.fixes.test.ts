import { beforeEach, describe, expect, it } from 'vitest';
import { addExercise } from '../../../test/fixtures';
import { createTestContext, type TestContext } from '../../../test/test-context';
import { addExerciseToWorkout, checkSet, completeSet, getWorkoutDetail, startWorkout, updateSet } from './workout-repository';

describe('checking a set from the workout screen', () => {
  let ctx: TestContext;
  let workoutId: string;
  let setId: string;

  beforeEach(() => {
    ctx = createTestContext();
    workoutId = startWorkout(ctx);
    addExerciseToWorkout(ctx, workoutId, addExercise(ctx, 'Bench Press'));
    setId = getWorkoutDetail(ctx, workoutId)!.exercises[0]!.sets[0]!.id;
  });

  function storedSet() {
    return getWorkoutDetail(ctx, workoutId)!.exercises[0]!.sets[0]!;
  }

  it('saves the typed draft over stored values and the previous fallback', () => {
    updateSet(ctx, setId, { weightKg: 80, reps: 6 });

    expect(checkSet(ctx, setId, { weightKg: 80, reps: 9 }, { weightKg: 100, reps: 10 })).toBe(true);

    expect(storedSet()).toMatchObject({ weightKg: 80, reps: 9, completedAt: ctx.now() });
  });

  it('uses the previous fallback only for fields left empty in the draft', () => {
    expect(checkSet(ctx, setId, { weightKg: 82.5, reps: null }, { weightKg: 100, reps: 10 })).toBe(true);
    expect(storedSet()).toMatchObject({ weightKg: 82.5, reps: 10 });
  });

  it('refuses to check a set without reps when there is no fallback', () => {
    expect(checkSet(ctx, setId, { weightKg: 50, reps: null })).toBe(false);
    expect(storedSet().completedAt).toBeNull();
  });
});

describe('editing a checked set', () => {
  let ctx: TestContext;
  let workoutId: string;
  let setId: string;

  beforeEach(() => {
    ctx = createTestContext();
    workoutId = startWorkout(ctx);
    addExerciseToWorkout(ctx, workoutId, addExercise(ctx, 'Push-up', 'bodyweight'));
    setId = getWorkoutDetail(ctx, workoutId)!.exercises[0]!.sets[0]!.id;
    completeSet(ctx, setId, { weightKg: 0, reps: 12 });
  });

  it('stores zero when the weight of a checked set is cleared so it keeps counting', () => {
    updateSet(ctx, setId, { weightKg: null });
    expect(getWorkoutDetail(ctx, workoutId)!.exercises[0]!.sets[0]!.weightKg).toBe(0);
  });

  it('rejects clearing the reps of a checked set', () => {
    expect(() => updateSet(ctx, setId, { reps: null })).toThrow('A checked set needs at least 1 rep');
    expect(() => updateSet(ctx, setId, { reps: 0 })).toThrow('A checked set needs at least 1 rep');
  });
});
