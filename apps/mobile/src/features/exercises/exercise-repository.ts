import { and, asc, eq, isNull, like, type SQL } from 'drizzle-orm';
import type { RepoContext } from '../../db/context';
import { exercises, type Equipment, type MuscleGroup } from '../../db/schema';
import type { CatalogExercise } from './catalog/catalog-types';

export type Exercise = typeof exercises.$inferSelect;

export interface ExerciseFilter {
  search?: string;
  equipment?: Equipment;
  muscleGroup?: MuscleGroup;
}

export interface NewExercise {
  name: string;
  equipment: Equipment;
  muscleGroup: MuscleGroup;
}

export function listExercises({ db }: RepoContext, filter: ExerciseFilter = {}): Exercise[] {
  const conditions: SQL[] = [isNull(exercises.deletedAt)];
  const search = filter.search?.trim();
  if (search) conditions.push(like(exercises.name, `%${search}%`));
  if (filter.equipment) conditions.push(eq(exercises.equipment, filter.equipment));
  if (filter.muscleGroup) conditions.push(eq(exercises.muscleGroup, filter.muscleGroup));
  return db.select().from(exercises).where(and(...conditions)).orderBy(asc(exercises.name)).all();
}

export function getExercise({ db }: RepoContext, id: string): Exercise | undefined {
  return db.select().from(exercises).where(eq(exercises.id, id)).get();
}

export function createExercise(ctx: RepoContext, input: NewExercise): Exercise {
  const name = input.name.trim();
  if (!name) throw new Error('Exercise name is required');
  const now = ctx.now();
  const row: Exercise = {
    id: ctx.newId(),
    name,
    equipment: input.equipment,
    muscleGroup: input.muscleGroup,
    imageKey: null,
    isCustom: true,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };
  ctx.db.insert(exercises).values(row).run();
  return row;
}

export function seedExercises(
  ctx: RepoContext,
  catalog: readonly CatalogExercise[],
  claimedDatasetIds: ReadonlySet<string>,
): void {
  const now = ctx.now();
  const rows = catalog
    .filter((entry) => !claimedDatasetIds.has(entry.datasetId))
    .map((entry) => ({
      id: entry.id,
      name: entry.name,
      equipment: entry.equipment,
      muscleGroup: entry.muscleGroup,
      imageKey: entry.slug,
      isCustom: false,
      createdAt: now,
      updatedAt: now,
    }));
  if (rows.length === 0) return;
  ctx.db.insert(exercises).values(rows).onConflictDoNothing().run();
}
