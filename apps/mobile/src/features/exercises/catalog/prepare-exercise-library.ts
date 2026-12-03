import { and, eq, isNull } from 'drizzle-orm';
import type { RepoContext } from '../../../db/context';
import { exercises } from '../../../db/schema';
import { getSetting, setSetting } from '../../settings/settings-repository';
import { seedExercises } from '../exercise-repository';
import { normalizeMuscleGroup } from '../vocabulary';
import type { CatalogExercise } from './catalog-types';
import { EXERCISE_CATALOG } from './exercise-catalog';
import { LEGACY_SEED_MAP, type LegacySeedMapping } from './legacy-seed-map';

const MIGRATION_FLAG = 'catalog_migration_v1';

function migrateLegacyLibrary(
  ctx: RepoContext,
  catalogByDatasetId: ReadonlyMap<string, CatalogExercise>,
  legacyMap: readonly LegacySeedMapping[],
): void {
  ctx.db.transaction((tx) => {
    const txCtx = { ...ctx, db: tx };
    const updatedAt = ctx.now();
    for (const mapping of legacyMap) {
      if (mapping.datasetId === null) {
        tx.update(exercises).set({ muscleGroup: mapping.muscleGroup, updatedAt }).where(and(eq(exercises.id, mapping.legacyId), isNull(exercises.deletedAt))).run();
        continue;
      }
      const entry = catalogByDatasetId.get(mapping.datasetId);
      if (!entry) throw new Error(`Legacy seed ${mapping.legacyId} maps to unknown catalog entry ${mapping.datasetId}`);
      tx.update(exercises)
        .set({ equipment: entry.equipment, muscleGroup: entry.muscleGroup, imageKey: entry.slug, updatedAt })
        .where(and(eq(exercises.id, mapping.legacyId), isNull(exercises.deletedAt)))
        .run();
    }
    const customs = tx.select({ id: exercises.id, muscleGroup: exercises.muscleGroup }).from(exercises).where(and(eq(exercises.isCustom, true), isNull(exercises.deletedAt))).all();
    for (const custom of customs) {
      tx.update(exercises).set({ muscleGroup: normalizeMuscleGroup(custom.muscleGroup) }).where(eq(exercises.id, custom.id)).run();
    }
    setSetting(txCtx, MIGRATION_FLAG, 'done');
  });
}

export function prepareExerciseLibrary(
  ctx: RepoContext,
  catalog: readonly CatalogExercise[] = EXERCISE_CATALOG,
  legacyMap: readonly LegacySeedMapping[] = LEGACY_SEED_MAP,
): void {
  const catalogByDatasetId = new Map(catalog.map((entry) => [entry.datasetId, entry]));
  if (getSetting(ctx, MIGRATION_FLAG) === undefined) migrateLegacyLibrary(ctx, catalogByDatasetId, legacyMap);

  const legacyByDatasetId = new Map(
    legacyMap.flatMap((mapping) => (mapping.datasetId ? [[mapping.datasetId, mapping] as const] : [])),
  );
  seedExercises(
    ctx,
    catalog.map((entry) => {
      const legacy = legacyByDatasetId.get(entry.datasetId);
      return legacy ? { ...entry, id: legacy.legacyId, name: legacy.name } : entry;
    }),
  );
}
