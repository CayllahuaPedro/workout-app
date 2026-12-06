import { beforeEach, describe, expect, it } from 'vitest';
import { addExercise } from '../../../test/fixtures';
import { createTestContext, type TestContext } from '../../../test/test-context';
import { addExerciseToWorkout, getWorkoutDetail, reorderWorkoutExercises, startWorkout } from './workout-repository';

describe('reorderWorkoutExercises', () => {
  let ctx: TestContext;
  let workoutId: string;
  let ids: string[];

  beforeEach(() => {
    ctx = createTestContext();
    workoutId = startWorkout(ctx, {});
    ids = ['Bench Press', 'Squat', 'Deadlift'].map((name) => addExerciseToWorkout(ctx, workoutId, addExercise(ctx, name)));
  });

  function names() {
    return getWorkoutDetail(ctx, workoutId)!.exercises.map((exercise) => exercise.exerciseName);
  }

  it('persists the given order of exercises', () => {
    reorderWorkoutExercises(ctx, workoutId, [ids[2]!, ids[0]!, ids[1]!]);
    expect(names()).toEqual(['Deadlift', 'Bench Press', 'Squat']);
  });

  it('keeps sets attached to their exercise', () => {
    const setsBefore = getWorkoutDetail(ctx, workoutId)!.exercises.map((exercise) => exercise.sets.map((set) => set.id));
    reorderWorkoutExercises(ctx, workoutId, [ids[1]!, ids[2]!, ids[0]!]);
    const setsAfter = getWorkoutDetail(ctx, workoutId)!.exercises.map((exercise) => exercise.sets.map((set) => set.id));
    expect(setsAfter).toEqual([setsBefore[1], setsBefore[2], setsBefore[0]]);
  });

  it('rejects an order that does not list every exercise of the workout', () => {
    expect(() => reorderWorkoutExercises(ctx, workoutId, [ids[0]!, ids[1]!])).toThrow();
    expect(names()).toEqual(['Bench Press', 'Squat', 'Deadlift']);
  });
});
