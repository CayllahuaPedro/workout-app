import { eq } from 'drizzle-orm';
import { beforeEach, describe, expect, it } from 'vitest';
import { createTestContext, type TestContext } from '../../../test/test-context';
import { addExercise } from '../../../test/fixtures';
import { exercises } from '../../db/schema';
import { createExercise, getExercise, listExercises, seedExercises } from './exercise-repository';
import { SEED_EXERCISES } from './seed-exercises';

describe('exercise repository', () => {
  let ctx: TestContext;

  beforeEach(() => {
    ctx = createTestContext();
  });

  it('ships seed exercises with unique ids', () => {
    expect(new Set(SEED_EXERCISES.map((exercise) => exercise.id)).size).toBe(SEED_EXERCISES.length);
  });

  it('seeds the library only once', () => {
    seedExercises(ctx, SEED_EXERCISES);
    seedExercises(ctx, SEED_EXERCISES);
    const listed = listExercises(ctx);
    expect(listed).toHaveLength(SEED_EXERCISES.length);
    expect(listed.every((exercise) => !exercise.isCustom)).toBe(true);
  });

  it('lists exercises alphabetically', () => {
    addExercise(ctx, 'Squat');
    addExercise(ctx, 'Bench Press');
    expect(listExercises(ctx).map((exercise) => exercise.name)).toEqual(['Bench Press', 'Squat']);
  });

  it('searches by name ignoring case', () => {
    addExercise(ctx, 'Bench Press');
    addExercise(ctx, 'Squat');
    expect(listExercises(ctx, { search: '  bench ' }).map((exercise) => exercise.name)).toEqual(['Bench Press']);
  });

  it('filters by equipment', () => {
    addExercise(ctx, 'Bench Press', 'barbell');
    addExercise(ctx, 'Dumbbell Curl', 'dumbbell');
    expect(listExercises(ctx, { equipment: 'dumbbell' }).map((exercise) => exercise.name)).toEqual(['Dumbbell Curl']);
  });

  it('hides soft-deleted exercises', () => {
    const id = addExercise(ctx, 'Bench Press');
    ctx.db.update(exercises).set({ deletedAt: ctx.now() }).where(eq(exercises.id, id)).run();
    expect(listExercises(ctx)).toEqual([]);
  });

  it('creates a custom exercise with a trimmed name and timestamps', () => {
    const created = createExercise(ctx, { name: '  Cable Fly ', equipment: 'cable', muscleGroup: ' Chest ' });
    expect(getExercise(ctx, created.id)).toEqual({
      id: created.id,
      name: 'Cable Fly',
      equipment: 'cable',
      muscleGroup: 'Chest',
      isCustom: true,
      createdAt: ctx.now(),
      updatedAt: ctx.now(),
      deletedAt: null,
    });
  });

  it('rejects a blank name', () => {
    expect(() => createExercise(ctx, { name: '   ', equipment: 'other', muscleGroup: '' })).toThrow('Exercise name is required');
  });
});
