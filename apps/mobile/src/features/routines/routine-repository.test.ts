import { eq } from 'drizzle-orm';
import { beforeEach, describe, expect, it } from 'vitest';
import { addExercise } from '../../../test/fixtures';
import { createTestContext, type TestContext } from '../../../test/test-context';
import { routineExercises, routines } from '../../db/schema';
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
      expect.objectContaining({ name: 'A', exerciseNames: ['Bench Press'] }),
      expect.objectContaining({ name: 'B', exerciseNames: [] }),
    ]);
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
