import { beforeEach, describe, expect, it } from 'vitest';
import { addExercise, blankSets } from '../../../test/fixtures';
import { createTestContext, type TestContext } from '../../../test/test-context';
import { saveRoutine } from '../routines/routine-repository';
import {
  addExerciseToWorkout,
  addSet,
  completeSet,
  deleteWorkout,
  finishWorkout,
  getActiveWorkoutId,
  getWorkoutDetail,
  listFinishedWorkouts,
  removeSet,
  removeWorkoutExercise,
  startWorkout,
  uncompleteSet,
  updateSet,
} from './workout-repository';

describe('workout repository', () => {
  let ctx: TestContext;
  let bench: string;
  let squat: string;

  beforeEach(() => {
    ctx = createTestContext();
    bench = addExercise(ctx, 'Bench Press');
    squat = addExercise(ctx, 'Squat');
  });

  function firstSetId(workoutId: string, exerciseIndex = 0): string {
    return getWorkoutDetail(ctx, workoutId)!.exercises[exerciseIndex]!.sets[0]!.id;
  }

  function setById(workoutId: string, setId: string) {
    return getWorkoutDetail(ctx, workoutId)!.exercises.flatMap((exercise) => exercise.sets).find((set) => set.id === setId);
  }

  it('starts an empty workout and marks it active', () => {
    const id = startWorkout(ctx);
    expect(getWorkoutDetail(ctx, id)).toMatchObject({ name: 'Workout', routineId: null, finishedAt: null, exercises: [] });
    expect(getActiveWorkoutId(ctx)).toBe(id);
  });

  it('copies the routine into the workout with empty sets', () => {
    const routineId = saveRoutine(ctx, { name: 'Push', notes: null, exercises: [{ exerciseId: bench, sets: blankSets(3), restSeconds: 90 }] });

    const id = startWorkout(ctx, { routineId });

    const detail = getWorkoutDetail(ctx, id)!;
    expect(detail).toMatchObject({ name: 'Push', routineId });
    expect(detail.exercises).toHaveLength(1);
    expect(detail.exercises[0]).toMatchObject({ exerciseId: bench, exerciseName: 'Bench Press', restSeconds: 90 });
    expect(detail.exercises[0]!.sets.map((set) => [set.position, set.weightKg, set.reps, set.completedAt])).toEqual([
      [0, null, null, null],
      [1, null, null, null],
      [2, null, null, null],
    ]);
  });

  it('fills the workout sets with the routine targets', () => {
    const routineId = saveRoutine(ctx, {
      name: 'Push',
      notes: null,
      exercises: [{ exerciseId: bench, sets: [{ weightKg: 60, reps: 10 }, { weightKg: 65, reps: null }], restSeconds: null }],
    });

    const id = startWorkout(ctx, { routineId });

    expect(getWorkoutDetail(ctx, id)!.exercises[0]!.sets.map((set) => [set.weightKg, set.reps])).toEqual([
      [60, 10],
      [65, null],
    ]);
  });

  it('keeps workout history when the routine changes later', () => {
    const routineId = saveRoutine(ctx, { name: 'Push', notes: null, exercises: [{ exerciseId: bench, sets: blankSets(1), restSeconds: null }] });
    const id = startWorkout(ctx, { routineId });
    completeSet(ctx, firstSetId(id), { weightKg: 80, reps: 8 });
    finishWorkout(ctx, id);

    saveRoutine(ctx, { id: routineId, name: 'Push', notes: null, exercises: [{ exerciseId: squat, sets: blankSets(1), restSeconds: null }] });

    expect(getWorkoutDetail(ctx, id)!.exercises.map((exercise) => exercise.exerciseName)).toEqual(['Bench Press']);
  });

  it('refuses to start a second workout', () => {
    startWorkout(ctx);
    expect(() => startWorkout(ctx)).toThrow('A workout is already in progress');
  });

  it('adds an exercise with one empty set and refuses duplicates', () => {
    const id = startWorkout(ctx);
    addExerciseToWorkout(ctx, id, bench);
    expect(getWorkoutDetail(ctx, id)!.exercises[0]!.sets).toHaveLength(1);
    expect(() => addExerciseToWorkout(ctx, id, bench)).toThrow('Exercise is already in this workout');
  });

  it('appends sets with increasing positions', () => {
    const id = startWorkout(ctx);
    const workoutExerciseId = addExerciseToWorkout(ctx, id, bench);
    addSet(ctx, workoutExerciseId);
    expect(getWorkoutDetail(ctx, id)!.exercises[0]!.sets.map((set) => set.position)).toEqual([0, 1]);
  });

  it('updates set values and type, stamping updated_at', () => {
    const id = startWorkout(ctx);
    addExerciseToWorkout(ctx, id, bench);
    const setId = firstSetId(id);
    ctx.advance();

    updateSet(ctx, setId, { weightKg: 82.5, reps: 8, type: 'drop' });

    expect(setById(id, setId)).toMatchObject({ weightKg: 82.5, reps: 8, type: 'drop', updatedAt: ctx.now() });
  });

  it('rejects invalid set values', () => {
    const id = startWorkout(ctx);
    addExerciseToWorkout(ctx, id, bench);
    const setId = firstSetId(id);
    expect(() => updateSet(ctx, setId, { weightKg: -1 })).toThrow('Weight must be zero or more');
    expect(() => updateSet(ctx, setId, { reps: 2.5 })).toThrow('Reps must be a whole number of zero or more');
  });

  it('keeps typed values over the previous fallback when completing', () => {
    const id = startWorkout(ctx);
    addExerciseToWorkout(ctx, id, bench);
    const setId = firstSetId(id);
    updateSet(ctx, setId, { weightKg: 80, reps: 6 });

    expect(completeSet(ctx, setId, { weightKg: 100, reps: 10 })).toBe(true);

    expect(setById(id, setId)).toMatchObject({ weightKg: 80, reps: 6, completedAt: ctx.now() });
  });

  it('fills empty fields from the previous fallback when completing', () => {
    const id = startWorkout(ctx);
    addExerciseToWorkout(ctx, id, bench);
    const setId = firstSetId(id);

    completeSet(ctx, setId, { weightKg: 80, reps: 8 });

    expect(setById(id, setId)).toMatchObject({ weightKg: 80, reps: 8 });
  });

  it('defaults weight to zero and refuses to complete a set without reps', () => {
    const id = startWorkout(ctx);
    addExerciseToWorkout(ctx, id, bench);
    const setId = firstSetId(id);

    expect(completeSet(ctx, setId)).toBe(false);
    expect(setById(id, setId)?.completedAt).toBeNull();

    updateSet(ctx, setId, { reps: 10 });
    expect(completeSet(ctx, setId)).toBe(true);
    expect(setById(id, setId)).toMatchObject({ weightKg: 0, reps: 10 });
  });

  it('marks a set as not done again', () => {
    const id = startWorkout(ctx);
    addExerciseToWorkout(ctx, id, bench);
    const setId = firstSetId(id);
    completeSet(ctx, setId, { weightKg: 80, reps: 8 });

    uncompleteSet(ctx, setId);

    expect(setById(id, setId)?.completedAt).toBeNull();
  });

  it('removes sets and exercises', () => {
    const id = startWorkout(ctx);
    const benchEntry = addExerciseToWorkout(ctx, id, bench);
    addExerciseToWorkout(ctx, id, squat);

    removeSet(ctx, firstSetId(id));
    removeWorkoutExercise(ctx, benchEntry);

    expect(getWorkoutDetail(ctx, id)!.exercises.map((exercise) => exercise.exerciseName)).toEqual(['Squat']);
  });

  it('finishing removes unchecked sets and exercises left empty', () => {
    const id = startWorkout(ctx);
    const benchEntry = addExerciseToWorkout(ctx, id, bench);
    addSet(ctx, benchEntry);
    addExerciseToWorkout(ctx, id, squat);
    completeSet(ctx, firstSetId(id), { weightKg: 80, reps: 8 });
    ctx.advance(60_000);

    finishWorkout(ctx, id);

    const detail = getWorkoutDetail(ctx, id)!;
    expect(detail.finishedAt).toBe(ctx.now());
    expect(detail.exercises.map((exercise) => [exercise.exerciseName, exercise.sets.length])).toEqual([['Bench Press', 1]]);
    expect(getActiveWorkoutId(ctx)).toBeUndefined();
  });

  it('deleting a workout hides it and frees the active slot', () => {
    const id = startWorkout(ctx);
    addExerciseToWorkout(ctx, id, bench);

    deleteWorkout(ctx, id);

    expect(getWorkoutDetail(ctx, id)).toBeUndefined();
    expect(getActiveWorkoutId(ctx)).toBeUndefined();
  });

  it('lists finished workouts newest first with exercise names', () => {
    const first = startWorkout(ctx);
    addExerciseToWorkout(ctx, first, bench);
    completeSet(ctx, firstSetId(first), { weightKg: 80, reps: 8 });
    finishWorkout(ctx, first);
    ctx.advance(86_400_000);
    const second = startWorkout(ctx);
    addExerciseToWorkout(ctx, second, squat);
    completeSet(ctx, firstSetId(second), { weightKg: 100, reps: 5 });
    finishWorkout(ctx, second);
    startWorkout(ctx);

    expect(listFinishedWorkouts(ctx).map((item) => [item.id, item.exercises.map((exercise) => exercise.exerciseName)])).toEqual([
      [second, ['Squat']],
      [first, ['Bench Press']],
    ]);
  });

  it('lists finished workouts with the sets of each exercise in order', () => {
    const id = startWorkout(ctx);
    addExerciseToWorkout(ctx, id, bench);
    completeSet(ctx, firstSetId(id), { weightKg: 80, reps: 8 });
    const workoutExerciseId = getWorkoutDetail(ctx, id)!.exercises[0]!.id;
    const second = addSet(ctx, workoutExerciseId);
    completeSet(ctx, second, { weightKg: 85, reps: 6 });
    addExerciseToWorkout(ctx, id, squat);
    completeSet(ctx, firstSetId(id, 1), { weightKg: 100, reps: 5 });
    finishWorkout(ctx, id);

    const [item] = listFinishedWorkouts(ctx);
    expect(item!.exercises.map((exercise) => [exercise.exerciseId, exercise.sets.map((set) => [set.weightKg, set.reps])])).toEqual([
      [bench, [[80, 8], [85, 6]]],
      [squat, [[100, 5]]],
    ]);
    expect(item!.exercises[0]!.sets.every((set) => set.completedAt !== null)).toBe(true);
  });
});
