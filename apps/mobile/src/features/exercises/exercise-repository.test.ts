import { eq } from 'drizzle-orm';
import { beforeEach, describe, expect, it } from 'vitest';
import { createTestContext, type TestContext } from '../../../test/test-context';
import { addExercise } from '../../../test/fixtures';
import { exercises } from '../../db/schema';
import type { CatalogExercise } from './catalog/catalog-types';
import { createExercise, getExercise, listExercises, seedExercises } from './exercise-repository';

const CATALOG: readonly CatalogExercise[] = [
  { id: 'cat-bench', datasetId: 'Bench', slug: 'bench', name: 'Bench Press', equipment: 'barbell', muscleGroup: 'chest' },
  { id: 'cat-row', datasetId: 'Row', slug: 'row', name: 'Cable Row', equipment: 'cable', muscleGroup: 'back' },
  { id: 'cat-curl', datasetId: 'Curl', slug: 'curl', name: 'Dumbbell Curl', equipment: 'dumbbell', muscleGroup: 'biceps' },
];

describe('exercise repository', () => {
  let ctx: TestContext;

  beforeEach(() => {
    ctx = createTestContext();
  });

  it('seeds the catalog once with image keys', () => {
    seedExercises(ctx, CATALOG, new Set());
    seedExercises(ctx, CATALOG, new Set());
    const listed = listExercises(ctx);
    expect(listed.map((exercise) => [exercise.id, exercise.imageKey, exercise.isCustom])).toEqual([
      ['cat-bench', 'bench', false],
      ['cat-row', 'row', false],
      ['cat-curl', 'curl', false],
    ]);
  });

  it('skips catalog entries claimed by legacy seeds', () => {
    seedExercises(ctx, CATALOG, new Set(['Row']));
    expect(listExercises(ctx).map((exercise) => exercise.id)).toEqual(['cat-bench', 'cat-curl']);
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

  it('filters by muscle group', () => {
    seedExercises(ctx, CATALOG, new Set());
    expect(listExercises(ctx, { muscleGroup: 'back' }).map((exercise) => exercise.name)).toEqual(['Cable Row']);
  });

  it('combines search, equipment and muscle group', () => {
    seedExercises(ctx, CATALOG, new Set());
    addExercise(ctx, 'Barbell Curl', 'barbell', 'biceps');
    addExercise(ctx, 'Reverse Barbell Curl', 'barbell', 'forearms');
    expect(listExercises(ctx, { search: 'curl', equipment: 'barbell', muscleGroup: 'biceps' }).map((e) => e.name)).toEqual([
      'Barbell Curl',
    ]);
    expect(listExercises(ctx, { search: 'curl', equipment: 'cable', muscleGroup: 'biceps' })).toEqual([]);
  });

  it('hides soft-deleted exercises', () => {
    const id = addExercise(ctx, 'Bench Press');
    ctx.db.update(exercises).set({ deletedAt: ctx.now() }).where(eq(exercises.id, id)).run();
    expect(listExercises(ctx)).toEqual([]);
  });

  it('creates custom exercises without image', () => {
    const created = createExercise(ctx, { name: '  Cable Fly ', equipment: 'cable', muscleGroup: 'chest' });
    expect(getExercise(ctx, created.id)).toEqual({
      id: created.id,
      name: 'Cable Fly',
      equipment: 'cable',
      muscleGroup: 'chest',
      imageKey: null,
      isCustom: true,
      createdAt: ctx.now(),
      updatedAt: ctx.now(),
      deletedAt: null,
    });
  });

  it('rejects a blank name', () => {
    expect(() => createExercise(ctx, { name: '   ', equipment: 'other', muscleGroup: 'other' })).toThrow('Exercise name is required');
  });
});
