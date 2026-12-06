import { eq, isNull } from 'drizzle-orm';
import { beforeEach, describe, expect, it } from 'vitest';
import { blankSets, logWorkout } from '../../../../test/fixtures';
import { LEGACY_SEEDS } from '../../../../test/legacy-seeds';
import { createTestContext, type TestContext } from '../../../../test/test-context';
import { exercises, type MuscleGroup } from '../../../db/schema';
import { getRoutineDetail, saveRoutine } from '../../routines/routine-repository';
import { getSetting } from '../../settings/settings-repository';
import { getExerciseSessions } from '../exercise-history';
import { getExercise } from '../exercise-repository';
import { EXERCISE_CATALOG } from './exercise-catalog';
import { LEGACY_SEED_MAP } from './legacy-seed-map';
import { prepareExerciseLibrary } from './prepare-exercise-library';

const BENCH_PRESS_ID = '72c42c0c-5660-4009-907c-d0521afce258';
const BULGARIAN_SPLIT_SQUAT_ID = 'b9ba69fc-1494-4684-befc-25f3853f37cb';

function insertLegacyLibrary(ctx: TestContext) {
  ctx.db
    .insert(exercises)
    .values(
      LEGACY_SEEDS.map((seed) => ({
        ...seed,
        muscleGroup: seed.muscleGroup as MuscleGroup,
        isCustom: false,
        createdAt: ctx.now(),
        updatedAt: ctx.now(),
      })),
    )
    .run();
}

function insertLegacyCustom(ctx: TestContext, id: string, muscleGroup: string) {
  ctx.db
    .insert(exercises)
    .values({
      id,
      name: `Custom ${id}`,
      equipment: 'other',
      muscleGroup: muscleGroup as MuscleGroup,
      isCustom: true,
      createdAt: ctx.now(),
      updatedAt: ctx.now(),
    })
    .run();
}

function catalogEntry(datasetId: string) {
  return EXERCISE_CATALOG.find((entry) => entry.datasetId === datasetId)!;
}

function liveRows(ctx: TestContext) {
  return ctx.db.select().from(exercises).where(isNull(exercises.deletedAt)).all();
}

describe('LEGACY_SEED_MAP', () => {
  it('covers every legacy seed exactly once', () => {
    expect(LEGACY_SEED_MAP.map((mapping) => mapping.legacyId).sort()).toEqual(LEGACY_SEEDS.map((seed) => seed.id).sort());
  });

  it('points only at catalog entries, each at most once', () => {
    const datasetIds = LEGACY_SEED_MAP.flatMap((mapping) => (mapping.datasetId ? [mapping.datasetId] : []));
    expect(new Set(datasetIds).size).toBe(datasetIds.length);
    for (const datasetId of datasetIds) expect(catalogEntry(datasetId)).toBeDefined();
  });
});

describe('prepareExerciseLibrary', () => {
  let ctx: TestContext;

  beforeEach(() => {
    ctx = createTestContext();
  });

  describe('on an existing install', () => {
    beforeEach(() => {
      insertLegacyLibrary(ctx);
      ctx.advance();
    });

    it('rewrites legacy seeds in place from the catalog but keeps their names', () => {
      prepareExerciseLibrary(ctx);
      const mapping = LEGACY_SEED_MAP.find((entry) => entry.legacyId === BENCH_PRESS_ID)!;
      const entry = catalogEntry(mapping.datasetId!);
      expect(entry.name).not.toBe('Bench Press');
      expect(getExercise(ctx, BENCH_PRESS_ID)).toMatchObject({
        name: 'Bench Press',
        equipment: entry.equipment,
        muscleGroup: entry.muscleGroup,
        imageKey: entry.slug,
        isCustom: false,
        updatedAt: ctx.now(),
      });
    });

    it('keeps an unmatched legacy seed name and gives it a fixed muscle group', () => {
      prepareExerciseLibrary(ctx);
      expect(getExercise(ctx, BULGARIAN_SPLIT_SQUAT_ID)).toMatchObject({
        name: 'Bulgarian Split Squat',
        muscleGroup: 'quads',
        imageKey: null,
      });
    });

    it('keeps references to legacy seeds intact', () => {
      const routineId = saveRoutine(ctx, {
        name: 'Push',
        notes: null,
        exercises: [{ exerciseId: BENCH_PRESS_ID, sets: blankSets(3), restSeconds: null }],
      });
      logWorkout(ctx, [{ exerciseId: BENCH_PRESS_ID, sets: [{ weightKg: 80, reps: 5 }] }]);
      const sessionsBefore = getExerciseSessions(ctx, BENCH_PRESS_ID);

      prepareExerciseLibrary(ctx);

      expect(getRoutineDetail(ctx, routineId)?.exercises.map((item) => item.exerciseId)).toEqual([BENCH_PRESS_ID]);
      expect(getExerciseSessions(ctx, BENCH_PRESS_ID)).toEqual(sessionsBefore);
    });

    it('does not insert catalog twins of legacy seeds', () => {
      prepareExerciseLibrary(ctx);
      const ids = new Set(liveRows(ctx).map((row) => row.id));
      for (const mapping of LEGACY_SEED_MAP) {
        if (mapping.datasetId) expect(ids.has(catalogEntry(mapping.datasetId).id)).toBe(false);
      }
      expect(liveRows(ctx)).toHaveLength(EXERCISE_CATALOG.length + LEGACY_SEED_MAP.filter((m) => !m.datasetId).length);
    });

    it('keeps a soft-deleted legacy seed deleted and its twin absent', () => {
      ctx.db.update(exercises).set({ deletedAt: ctx.now() }).where(eq(exercises.id, BENCH_PRESS_ID)).run();
      prepareExerciseLibrary(ctx);
      const mapping = LEGACY_SEED_MAP.find((entry) => entry.legacyId === BENCH_PRESS_ID)!;
      expect(getExercise(ctx, BENCH_PRESS_ID)?.deletedAt).not.toBeNull();
      expect(getExercise(ctx, catalogEntry(mapping.datasetId!).id)).toBeUndefined();
    });

    it('leaves soft-deleted legacy seeds and customs untouched', () => {
      insertLegacyCustom(ctx, 'custom-deleted', 'Legs');
      ctx.db.update(exercises).set({ deletedAt: ctx.now() }).where(eq(exercises.id, BENCH_PRESS_ID)).run();
      ctx.db.update(exercises).set({ deletedAt: ctx.now() }).where(eq(exercises.id, 'custom-deleted')).run();
      const before = [getExercise(ctx, BENCH_PRESS_ID), getExercise(ctx, 'custom-deleted')];
      ctx.advance();
      prepareExerciseLibrary(ctx);
      expect([getExercise(ctx, BENCH_PRESS_ID), getExercise(ctx, 'custom-deleted')]).toEqual(before);
    });

    it('normalizes custom muscle groups', () => {
      insertLegacyCustom(ctx, 'custom-legs', 'Legs');
      insertLegacyCustom(ctx, 'custom-neck', 'Neck');
      prepareExerciseLibrary(ctx);
      expect(getExercise(ctx, 'custom-legs')?.muscleGroup).toBe('quads');
      expect(getExercise(ctx, 'custom-neck')?.muscleGroup).toBe('other');
    });

    it('is idempotent', () => {
      prepareExerciseLibrary(ctx);
      const first = ctx.db.select().from(exercises).all();
      ctx.advance();
      prepareExerciseLibrary(ctx);
      expect(ctx.db.select().from(exercises).all()).toEqual(first);
    });

    it('rolls back on failure', () => {
      const broken = [{ legacyId: BENCH_PRESS_ID, name: 'Bench Press', datasetId: 'Missing_From_Catalog', muscleGroup: 'chest' as const }];
      const before = ctx.db.select().from(exercises).all();
      expect(() => prepareExerciseLibrary(ctx, EXERCISE_CATALOG, broken)).toThrow('Missing_From_Catalog');
      expect(ctx.db.select().from(exercises).all()).toEqual(before);
      expect(getSetting(ctx, 'catalog_migration_v1')).toBeUndefined();
    });
  });

  it('fresh install seeds the full catalog with claimed entries under their legacy ids', () => {
    prepareExerciseLibrary(ctx);
    const ids = new Set(liveRows(ctx).map((row) => row.id));
    expect(ids.size).toBe(EXERCISE_CATALOG.length);
    for (const mapping of LEGACY_SEED_MAP) {
      if (mapping.datasetId) expect(ids.has(mapping.legacyId)).toBe(true);
    }
    expect(getExercise(ctx, BENCH_PRESS_ID)?.imageKey).not.toBeNull();
  });

  it('fresh install uses the familiar legacy names', () => {
    prepareExerciseLibrary(ctx);
    for (const seed of LEGACY_SEEDS) {
      const mapping = LEGACY_SEED_MAP.find((entry) => entry.legacyId === seed.id)!;
      if (mapping.datasetId) expect(getExercise(ctx, seed.id)?.name).toBe(seed.name);
    }
  });
});
