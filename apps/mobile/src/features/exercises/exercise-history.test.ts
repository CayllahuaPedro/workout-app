import { beforeEach, describe, expect, it } from 'vitest';
import { addExercise, logWorkout } from '../../../test/fixtures';
import { createTestContext, type TestContext } from '../../../test/test-context';
import { deleteWorkout, getWorkoutDetail, startWorkout, updateSet } from '../workouts/workout-repository';
import { getExerciseSessions, getPreviousSets } from './exercise-history';

describe('exercise history', () => {
  let ctx: TestContext;
  let bench: string;

  beforeEach(() => {
    ctx = createTestContext();
    bench = addExercise(ctx, 'Bench Press');
  });

  it('returns one session per workout with the exercise, oldest first', () => {
    const first = logWorkout(ctx, [{ exerciseId: bench, sets: [{ weightKg: 80, reps: 8 }] }]);
    const second = logWorkout(ctx, [{ exerciseId: bench, sets: [{ weightKg: 40, reps: 10, type: 'warmup' }, { weightKg: 85, reps: 6 }] }]);

    const sessions = getExerciseSessions(ctx, bench);

    expect(sessions.map((session) => session.workoutId)).toEqual([first, second]);
    expect(sessions[1]!.sets).toEqual([
      expect.objectContaining({ position: 0, weightKg: 40, reps: 10, type: 'warmup' }),
      expect.objectContaining({ position: 1, weightKg: 85, reps: 6, type: 'normal' }),
    ]);
  });

  it('excludes deleted workouts', () => {
    const id = logWorkout(ctx, [{ exerciseId: bench, sets: [{ weightKg: 80, reps: 8 }] }]);
    deleteWorkout(ctx, id);
    expect(getExerciseSessions(ctx, bench)).toEqual([]);
  });

  it('reflects edits to past sets', () => {
    const id = logWorkout(ctx, [{ exerciseId: bench, sets: [{ weightKg: 80, reps: 8 }] }]);
    const setId = getWorkoutDetail(ctx, id)!.exercises[0]!.sets[0]!.id;

    updateSet(ctx, setId, { weightKg: 90 });

    expect(getExerciseSessions(ctx, bench)[0]!.sets[0]!.weightKg).toBe(90);
  });

  it('finds previous sets from the latest earlier workout', () => {
    logWorkout(ctx, [{ exerciseId: bench, sets: [{ weightKg: 70, reps: 8 }] }]);
    logWorkout(ctx, [{ exerciseId: bench, sets: [{ weightKg: 80, reps: 8 }, { weightKg: 80, reps: 7 }] }]);
    const active = startWorkout(ctx);
    const { startedAt } = getWorkoutDetail(ctx, active)!;

    expect(getPreviousSets(ctx, bench, { workoutId: active, startedAt })).toEqual([
      { weightKg: 80, reps: 8 },
      { weightKg: 80, reps: 7 },
    ]);
  });

  it('ignores later workouts when editing an older one', () => {
    const older = logWorkout(ctx, [{ exerciseId: bench, sets: [{ weightKg: 70, reps: 8 }] }]);
    logWorkout(ctx, [{ exerciseId: bench, sets: [{ weightKg: 80, reps: 8 }] }]);
    const { startedAt } = getWorkoutDetail(ctx, older)!;

    expect(getPreviousSets(ctx, bench, { workoutId: older, startedAt })).toEqual([]);
  });
});
