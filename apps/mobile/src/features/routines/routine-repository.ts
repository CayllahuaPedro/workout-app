import { and, asc, eq, inArray, isNotNull, isNull, max } from 'drizzle-orm';
import type { Db, RepoContext } from '../../db/context';
import { exercises, routineExercises, routineSets, routines, workouts } from '../../db/schema';
import type { Exercise } from '../exercises/exercise-repository';

export interface RoutineSetInput {
  weightKg: number | null;
  reps: number | null;
}

export interface RoutineExerciseInput {
  exerciseId: string;
  sets: RoutineSetInput[];
  restSeconds: number | null;
}

export interface SaveRoutineInput {
  id?: string;
  name: string;
  notes: string | null;
  exercises: RoutineExerciseInput[];
}

export interface RoutineSummary {
  id: string;
  name: string;
  exercises: { name: string; targetSets: number }[];
  lastPerformedAt: number | null;
}

export interface RoutinePreviewExercise {
  exerciseId: string;
  name: string;
  targetSets: number;
  muscleGroup: Exercise['muscleGroup'];
  equipment: Exercise['equipment'];
  imageKey: string | null;
}

export interface RoutinePreview {
  id: string;
  name: string;
  lastPerformedAt: number | null;
  exercises: RoutinePreviewExercise[];
}

export interface RoutineExerciseDetail {
  id: string;
  exerciseId: string;
  exerciseName: string;
  position: number;
  targetSets: number;
  restSeconds: number | null;
  sets: RoutineSetInput[];
}

export interface RoutineDetail {
  id: string;
  name: string;
  notes: string | null;
  exercises: RoutineExerciseDetail[];
}

function validate(input: SaveRoutineInput): string {
  const name = input.name.trim();
  if (!name) throw new Error('Routine name is required');
  const ids = input.exercises.map((item) => item.exerciseId);
  if (new Set(ids).size !== ids.length) throw new Error('A routine cannot repeat an exercise');
  if (input.exercises.some((item) => item.sets.length < 1)) throw new Error('Each exercise needs at least one set');
  return name;
}

function nextRoutinePosition(db: Db): number {
  const current = db.select({ value: max(routines.position) }).from(routines).get()?.value ?? -1;
  return current + 1;
}

export function saveRoutine(ctx: RepoContext, input: SaveRoutineInput): string {
  const name = validate(input);
  const now = ctx.now();
  const routineId = input.id ?? ctx.newId();

  ctx.db.transaction((tx) => {
    if (input.id) {
      tx.update(routines).set({ name, notes: input.notes, updatedAt: now }).where(eq(routines.id, routineId)).run();
      tx.update(routineExercises)
        .set({ deletedAt: now, updatedAt: now })
        .where(and(eq(routineExercises.routineId, routineId), isNull(routineExercises.deletedAt)))
        .run();
    } else {
      tx.insert(routines)
        .values({ id: routineId, name, notes: input.notes, position: nextRoutinePosition(tx), createdAt: now, updatedAt: now })
        .run();
    }

    input.exercises.forEach((item, position) => {
      const routineExerciseId = ctx.newId();
      tx.insert(routineExercises)
        .values({
          id: routineExerciseId,
          routineId,
          exerciseId: item.exerciseId,
          position,
          targetSets: item.sets.length,
          restSeconds: item.restSeconds,
          createdAt: now,
          updatedAt: now,
        })
        .run();
      tx.insert(routineSets)
        .values(
          item.sets.map((set, setPosition) => ({
            id: ctx.newId(),
            routineExerciseId,
            position: setPosition,
            weightKg: set.weightKg,
            reps: set.reps,
            createdAt: now,
            updatedAt: now,
          })),
        )
        .run();
    });
  });

  return routineId;
}

function lastPerformedByRoutine(db: Db, routineId?: string): Map<string | null, number | null> {
  return new Map(
    db
      .select({ routineId: workouts.routineId, finishedAt: max(workouts.finishedAt) })
      .from(workouts)
      .where(and(routineId ? eq(workouts.routineId, routineId) : isNotNull(workouts.routineId), isNull(workouts.deletedAt)))
      .groupBy(workouts.routineId)
      .all()
      .map((row) => [row.routineId, row.finishedAt]),
  );
}

export function listRoutines({ db }: RepoContext): RoutineSummary[] {
  const lastPerformed = lastPerformedByRoutine(db);
  const rows = db
    .select({ id: routines.id, name: routines.name, exerciseName: exercises.name, targetSets: routineExercises.targetSets })
    .from(routines)
    .leftJoin(routineExercises, and(eq(routineExercises.routineId, routines.id), isNull(routineExercises.deletedAt)))
    .leftJoin(exercises, eq(exercises.id, routineExercises.exerciseId))
    .where(isNull(routines.deletedAt))
    .orderBy(asc(routines.position), asc(routineExercises.position))
    .all();

  const byId = new Map<string, RoutineSummary>();
  for (const row of rows) {
    const summary = byId.get(row.id) ?? { id: row.id, name: row.name, exercises: [], lastPerformedAt: lastPerformed.get(row.id) ?? null };
    if (row.exerciseName && row.targetSets !== null) summary.exercises.push({ name: row.exerciseName, targetSets: row.targetSets });
    byId.set(row.id, summary);
  }
  return [...byId.values()];
}

export function getRoutinePreview({ db }: RepoContext, id: string): RoutinePreview | undefined {
  const routine = db.select({ id: routines.id, name: routines.name }).from(routines).where(and(eq(routines.id, id), isNull(routines.deletedAt))).get();
  if (!routine) return undefined;
  const exerciseRows = db
    .select({
      exerciseId: routineExercises.exerciseId,
      name: exercises.name,
      targetSets: routineExercises.targetSets,
      muscleGroup: exercises.muscleGroup,
      equipment: exercises.equipment,
      imageKey: exercises.imageKey,
    })
    .from(routineExercises)
    .innerJoin(exercises, eq(exercises.id, routineExercises.exerciseId))
    .where(and(eq(routineExercises.routineId, id), isNull(routineExercises.deletedAt)))
    .orderBy(asc(routineExercises.position))
    .all();
  return { ...routine, lastPerformedAt: lastPerformedByRoutine(db, id).get(id) ?? null, exercises: exerciseRows };
}

export function getRoutineDetail({ db }: RepoContext, id: string): RoutineDetail | undefined {
  const routine = db.select().from(routines).where(and(eq(routines.id, id), isNull(routines.deletedAt))).get();
  if (!routine) return undefined;

  const items = db
    .select({
      id: routineExercises.id,
      exerciseId: routineExercises.exerciseId,
      exerciseName: exercises.name,
      position: routineExercises.position,
      targetSets: routineExercises.targetSets,
      restSeconds: routineExercises.restSeconds,
    })
    .from(routineExercises)
    .innerJoin(exercises, eq(exercises.id, routineExercises.exerciseId))
    .where(and(eq(routineExercises.routineId, id), isNull(routineExercises.deletedAt)))
    .orderBy(asc(routineExercises.position))
    .all();

  const setsByExercise = new Map<string, RoutineSetInput[]>();
  if (items.length > 0) {
    const rows = db
      .select({ routineExerciseId: routineSets.routineExerciseId, weightKg: routineSets.weightKg, reps: routineSets.reps })
      .from(routineSets)
      .where(and(inArray(routineSets.routineExerciseId, items.map((item) => item.id)), isNull(routineSets.deletedAt)))
      .orderBy(asc(routineSets.position))
      .all();
    for (const { routineExerciseId, weightKg, reps } of rows) {
      setsByExercise.set(routineExerciseId, [...(setsByExercise.get(routineExerciseId) ?? []), { weightKg, reps }]);
    }
  }

  return {
    id: routine.id,
    name: routine.name,
    notes: routine.notes,
    exercises: items.map((item) => {
      const sets = setsByExercise.get(item.id) ?? Array.from({ length: item.targetSets }, () => ({ weightKg: null, reps: null }));
      return { ...item, targetSets: sets.length, sets };
    }),
  };
}

export function deleteRoutine(ctx: RepoContext, id: string): void {
  const now = ctx.now();
  ctx.db.transaction((tx) => {
    tx.update(routineExercises)
      .set({ deletedAt: now, updatedAt: now })
      .where(and(eq(routineExercises.routineId, id), isNull(routineExercises.deletedAt)))
      .run();
    tx.update(routines).set({ deletedAt: now, updatedAt: now }).where(eq(routines.id, id)).run();
  });
}

export function renameRoutine(ctx: RepoContext, id: string, name: string): void {
  const trimmed = name.trim();
  if (!trimmed) throw new Error('Routine name is required');
  ctx.db.update(routines).set({ name: trimmed, updatedAt: ctx.now() }).where(eq(routines.id, id)).run();
}
