import { and, asc, eq, isNull, like, type SQL } from 'drizzle-orm';
import type { RepoContext } from '../../db/context';
import { exercises, type Equipment } from '../../db/schema';

export type Exercise = typeof exercises.$inferSelect;

export interface ExerciseFilter {
  search?: string;
  equipment?: Equipment;
}

export interface NewExercise {
  name: string;
  equipment: Equipment;
  muscleGroup: string;
}

export interface SeedExercise extends NewExercise {
  id: string;
}

export function listExercises({ db }: RepoContext, filter: ExerciseFilter = {}): Exercise[] {
  const conditions: SQL[] = [isNull(exercises.deletedAt)];
  const search = filter.search?.trim();
  if (search) conditions.push(like(exercises.name, `%${search}%`));
  if (filter.equipment) conditions.push(eq(exercises.equipment, filter.equipment));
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
    muscleGroup: input.muscleGroup.trim(),
    isCustom: true,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };
  ctx.db.insert(exercises).values(row).run();
  return row;
}

export function seedExercises(ctx: RepoContext, seeds: readonly SeedExercise[]): void {
  const now = ctx.now();
  ctx.db
    .insert(exercises)
    .values(seeds.map((seed) => ({ ...seed, isCustom: false, createdAt: now, updatedAt: now })))
    .onConflictDoNothing()
    .run();
}
