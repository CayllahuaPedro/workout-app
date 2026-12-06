import { eq } from 'drizzle-orm';
import { beforeEach, describe, expect, it } from 'vitest';
import { addExercise } from '../../../test/fixtures';
import { createTestContext, type TestContext } from '../../../test/test-context';
import { routineExercises, routines } from '../../db/schema';
import { finishWorkout, startWorkout } from '../workouts/workout-repository';
import { deleteRoutine, getRoutineDetail, listRoutines, saveRoutine } from './routine-repository';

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
        { exerciseId: squat, targetSets: 5, restSeconds: 180 },
        { exerciseId: bench, targetSets: 3, restSeconds: null },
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
    saveRoutine(ctx, { name: 'A', notes: null, exercises: [{ exerciseId: bench, targetSets: 3, restSeconds: null }] });
    saveRoutine(ctx, { name: 'B', notes: null, exercises: [] });
    expect(listRoutines(ctx)).toEqual([
      expect.objectContaining({ name: 'A', exercises: [{ name: 'Bench Press', targetSets: 3 }] }),
      expect.objectContaining({ name: 'B', exercises: [] }),
    ]);
  });

  it('reports when each routine was last finished', () => {
    const done = saveRoutine(ctx, { name: 'Done', notes: null, exercises: [{ exerciseId: bench, targetSets: 1, restSeconds: null }] });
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

  it('replaces exercises when editing and stamps updated_at', () => {
    const id = saveRoutine(ctx, { name: 'A', notes: null, exercises: [{ exerciseId: bench, targetSets: 3, restSeconds: null }] });
    ctx.advance();

    saveRoutine(ctx, { id, name: 'A2', notes: 'heavy', exercises: [{ exerciseId: squat, targetSets: 4, restSeconds: 120 }] });

    expect(getRoutineDetail(ctx, id)).toMatchObject({ name: 'A2', notes: 'heavy', exercises: [{ exerciseId: squat, targetSets: 4 }] });
    expect(ctx.db.select().from(routines).where(eq(routines.id, id)).get()?.updatedAt).toBe(ctx.now());
    const oldRow = ctx.db.select().from(routineExercises).where(eq(routineExercises.exerciseId, bench)).get();
    expect(oldRow?.deletedAt).toBe(ctx.now());
  });

  it('rejects a blank name', () => {
    expect(() => saveRoutine(ctx, { name: ' ', notes: null, exercises: [] })).toThrow('Routine name is required');
  });

  it('rejects repeated exercises', () => {
    const repeated = { exerciseId: bench, targetSets: 3, restSeconds: null };
    expect(() => saveRoutine(ctx, { name: 'A', notes: null, exercises: [repeated, repeated] })).toThrow(
      'A routine cannot repeat an exercise',
    );
  });

  it('rejects target sets below one', () => {
    expect(() =>
      saveRoutine(ctx, { name: 'A', notes: null, exercises: [{ exerciseId: bench, targetSets: 0, restSeconds: null }] }),
    ).toThrow('Target sets must be at least 1');
  });

  it('soft-deletes a routine and its exercises', () => {
    const id = saveRoutine(ctx, { name: 'A', notes: null, exercises: [{ exerciseId: bench, targetSets: 3, restSeconds: null }] });
    ctx.advance();

    deleteRoutine(ctx, id);

    expect(listRoutines(ctx)).toEqual([]);
    expect(getRoutineDetail(ctx, id)).toBeUndefined();
    const rows = ctx.db.select().from(routineExercises).where(eq(routineExercises.routineId, id)).all();
    expect(rows.every((row) => row.deletedAt === ctx.now() && row.updatedAt === ctx.now())).toBe(true);
  });
});
