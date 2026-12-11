import { eq } from 'drizzle-orm';
import { beforeEach, describe, expect, it } from 'vitest';
import { addExercise, blankSets } from '../../../test/fixtures';
import { createTestContext, type TestContext } from '../../../test/test-context';
import { routineExercises, routineSets, routines } from '../../db/schema';
import { finishWorkout, startWorkout } from '../workouts/workout-repository';
import { deleteRoutine, getRoutineDetail, getRoutinePreview, listRoutines, renameRoutine, saveRoutine } from './routine-repository';

describe('routine repository', () => {
  let ctx: TestContext;
  let bench: string;
  let squat: string;

  beforeEach(() => {
    ctx = createTestContext();
    bench = addExercise(ctx, 'Bench Press');
    squat = addExercise(ctx, 'Squat');
  });

  it('creates a routine with exercises in the given order', () => {
    const id = saveRoutine(ctx, {
      name: ' Push Day ',
      notes: null,
      exercises: [
        { exerciseId: squat, sets: blankSets(5), restSeconds: 180 },
        { exerciseId: bench, sets: blankSets(3), restSeconds: null },
      ],
    });

    expect(getRoutineDetail(ctx, id)).toEqual({
      id,
      name: 'Push Day',
      notes: null,
      exercises: [
        expect.objectContaining({ exerciseId: squat, exerciseName: 'Squat', position: 0, targetSets: 5, restSeconds: 180 }),
        expect.objectContaining({ exerciseId: bench, exerciseName: 'Bench Press', position: 1, targetSets: 3, restSeconds: null }),
      ],
    });
  });

  it('lists routines in creation order with exercise names', () => {
    saveRoutine(ctx, { name: 'A', notes: null, exercises: [{ exerciseId: bench, sets: blankSets(3), restSeconds: null }] });
    saveRoutine(ctx, { name: 'B', notes: null, exercises: [] });
    expect(listRoutines(ctx)).toEqual([
      expect.objectContaining({ name: 'A', exercises: [{ name: 'Bench Press', targetSets: 3 }] }),
      expect.objectContaining({ name: 'B', exercises: [] }),
    ]);
  });

  it('reports when each routine was last finished', () => {
    const done = saveRoutine(ctx, { name: 'Done', notes: null, exercises: [{ exerciseId: bench, sets: blankSets(1), restSeconds: null }] });
    saveRoutine(ctx, { name: 'Never', notes: null, exercises: [] });
    const first = startWorkout(ctx, { routineId: done });
    finishWorkout(ctx, first);
    ctx.advance();
    const second = startWorkout(ctx, { routineId: done });
    finishWorkout(ctx, second);
    const finishedAt = ctx.now();
    ctx.advance();
    startWorkout(ctx, { routineId: done });

    expect(listRoutines(ctx).map((routine) => routine.lastPerformedAt)).toEqual([finishedAt, null]);
  });

  it('stores the target weight and reps of each set', () => {
    const id = saveRoutine(ctx, {
      name: 'A',
      notes: null,
      exercises: [{ exerciseId: bench, sets: [{ weightKg: 25, reps: 12 }, { weightKg: 27.5, reps: 10 }], restSeconds: null }],
    });

    expect(getRoutineDetail(ctx, id)!.exercises[0]).toMatchObject({
      targetSets: 2,
      sets: [
        { weightKg: 25, reps: 12 },
        { weightKg: 27.5, reps: 10 },
      ],
    });
  });

  it('gives older routines blank sets matching their target count', () => {
    const id = saveRoutine(ctx, { name: 'Old', notes: null, exercises: [{ exerciseId: bench, sets: blankSets(1), restSeconds: null }] });
    ctx.db.delete(routineSets).run();
    ctx.db.update(routineExercises).set({ targetSets: 3 }).run();

    expect(getRoutineDetail(ctx, id)!.exercises[0]!.sets).toEqual(blankSets(3));
  });

  it('renames a routine without touching its exercises', () => {
    const id = saveRoutine(ctx, { name: 'A', notes: null, exercises: [{ exerciseId: bench, sets: blankSets(2), restSeconds: null }] });

    renameRoutine(ctx, id, '  Upper  ');

    expect(getRoutineDetail(ctx, id)).toMatchObject({ name: 'Upper', exercises: [{ exerciseId: bench, targetSets: 2 }] });
  });

  it('refuses an empty routine name', () => {
    const id = saveRoutine(ctx, { name: 'A', notes: null, exercises: [] });
    expect(() => renameRoutine(ctx, id, '   ')).toThrow('Routine name is required');
  });

  it('replaces exercises when editing and stamps updated_at', () => {
    const id = saveRoutine(ctx, { name: 'A', notes: null, exercises: [{ exerciseId: bench, sets: blankSets(3), restSeconds: null }] });
    ctx.advance();

    saveRoutine(ctx, { id, name: 'A2', notes: 'heavy', exercises: [{ exerciseId: squat, sets: blankSets(4), restSeconds: 120 }] });

    expect(getRoutineDetail(ctx, id)).toMatchObject({ name: 'A2', notes: 'heavy', exercises: [{ exerciseId: squat, targetSets: 4 }] });
    expect(ctx.db.select().from(routines).where(eq(routines.id, id)).get()?.updatedAt).toBe(ctx.now());
    const oldRow = ctx.db.select().from(routineExercises).where(eq(routineExercises.exerciseId, bench)).get();
    expect(oldRow?.deletedAt).toBe(ctx.now());
  });

  it('rejects a blank name', () => {
    expect(() => saveRoutine(ctx, { name: ' ', notes: null, exercises: [] })).toThrow('Routine name is required');
  });

  it('rejects repeated exercises', () => {
    const repeated = { exerciseId: bench, sets: blankSets(3), restSeconds: null };
    expect(() => saveRoutine(ctx, { name: 'A', notes: null, exercises: [repeated, repeated] })).toThrow(
      'A routine cannot repeat an exercise',
    );
  });

  it('rejects an exercise without sets', () => {
    expect(() =>
      saveRoutine(ctx, { name: 'A', notes: null, exercises: [{ exerciseId: bench, sets: [], restSeconds: null }] }),
    ).toThrow('Each exercise needs at least one set');
  });

  it('soft-deletes a routine and its exercises', () => {
    const id = saveRoutine(ctx, { name: 'A', notes: null, exercises: [{ exerciseId: bench, sets: blankSets(3), restSeconds: null }] });
    ctx.advance();

    deleteRoutine(ctx, id);

    expect(listRoutines(ctx)).toEqual([]);
    expect(getRoutineDetail(ctx, id)).toBeUndefined();
    const rows = ctx.db.select().from(routineExercises).where(eq(routineExercises.routineId, id)).all();
    expect(rows.every((row) => row.deletedAt === ctx.now() && row.updatedAt === ctx.now())).toBe(true);
  });

  it('previews a routine with its exercises and when it was last finished', () => {
    const row = addExercise(ctx, 'Seated Row', 'cable', 'back');
    const id = saveRoutine(ctx, {
      name: 'Pull',
      notes: null,
      exercises: [
        { exerciseId: row, sets: blankSets(4), restSeconds: null },
        { exerciseId: bench, sets: blankSets(3), restSeconds: null },
      ],
    });
    finishWorkout(ctx, startWorkout(ctx, { routineId: id }));

    expect(getRoutinePreview(ctx, id)).toEqual({
      id,
      name: 'Pull',
      lastPerformedAt: ctx.now(),
      exercises: [
        { exerciseId: row, name: 'Seated Row', targetSets: 4, muscleGroup: 'back', equipment: 'cable', imageKey: null },
        { exerciseId: bench, name: 'Bench Press', targetSets: 3, muscleGroup: 'other', equipment: 'barbell', imageKey: null },
      ],
    });
  });

  it('previews a routine that was never finished', () => {
    const id = saveRoutine(ctx, { name: 'New', notes: null, exercises: [] });

    expect(getRoutinePreview(ctx, id)).toMatchObject({ lastPerformedAt: null, exercises: [] });
    expect(getRoutinePreview(ctx, 'missing')).toBeUndefined();
  });
});
