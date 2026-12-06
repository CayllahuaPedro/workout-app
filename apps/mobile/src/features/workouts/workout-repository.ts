import type { LoggedSet, SetType } from '@workout/domain';
import { and, asc, desc, eq, inArray, isNotNull, isNull, max } from 'drizzle-orm';
import type { Db, RepoContext } from '../../db/context';
import { exercises, sets, workoutExercises, workouts, type Equipment } from '../../db/schema';
import { getRoutineDetail } from '../routines/routine-repository';

export type SetRow = typeof sets.$inferSelect;

export interface WorkoutExerciseDetail {
  id: string;
  exerciseId: string;
  exerciseName: string;
  equipment: Equipment;
  position: number;
  restSeconds: number | null;
  sets: SetRow[];
}

export interface WorkoutDetail {
  id: string;
  name: string;
  routineId: string | null;
  startedAt: number;
  finishedAt: number | null;
  notes: string | null;
  exercises: WorkoutExerciseDetail[];
}

export interface WorkoutListExercise {
  id: string;
  exerciseId: string;
  exerciseName: string;
  sets: LoggedSet[];
}

export interface WorkoutListItem {
  id: string;
  name: string;
  startedAt: number;
  finishedAt: number;
  exercises: WorkoutListExercise[];
}

export interface SetPatch {
  weightKg?: number | null;
  reps?: number | null;
  type?: SetType;
}

export interface SetFallback {
  weightKg: number;
  reps: number;
}

function emptySet(id: string, workoutExerciseId: string, position: number, now: number): SetRow {
  return {
    id,
    workoutExerciseId,
    position,
    weightKg: null,
    reps: null,
    type: 'normal',
    completedAt: null,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };
}

function nextExercisePosition(db: Db, workoutId: string): number {
  const current = db
    .select({ value: max(workoutExercises.position) })
    .from(workoutExercises)
    .where(eq(workoutExercises.workoutId, workoutId))
    .get()?.value;
  return (current ?? -1) + 1;
}

function nextSetPosition(db: Db, workoutExerciseId: string): number {
  const current = db
    .select({ value: max(sets.position) })
    .from(sets)
    .where(eq(sets.workoutExerciseId, workoutExerciseId))
    .get()?.value;
  return (current ?? -1) + 1;
}

function liveExerciseIds(db: Db, workoutId: string): string[] {
  return db
    .select({ id: workoutExercises.id })
    .from(workoutExercises)
    .where(and(eq(workoutExercises.workoutId, workoutId), isNull(workoutExercises.deletedAt)))
    .all()
    .map((row) => row.id);
}

function validatePatch(patch: SetPatch): void {
  if (patch.weightKg != null && !(Number.isFinite(patch.weightKg) && patch.weightKg >= 0)) {
    throw new Error('Weight must be zero or more');
  }
  if (patch.reps != null && !(Number.isInteger(patch.reps) && patch.reps >= 0)) {
    throw new Error('Reps must be a whole number of zero or more');
  }
}

export function getActiveWorkoutId({ db }: RepoContext): string | undefined {
  return db
    .select({ id: workouts.id })
    .from(workouts)
    .where(and(isNull(workouts.finishedAt), isNull(workouts.deletedAt)))
    .get()?.id;
}

export function startWorkout(ctx: RepoContext, options: { routineId?: string } = {}): string {
  if (getActiveWorkoutId(ctx)) throw new Error('A workout is already in progress');
  const routine = options.routineId ? getRoutineDetail(ctx, options.routineId) : undefined;
  if (options.routineId && !routine) throw new Error('Routine not found');

  const now = ctx.now();
  const workoutId = ctx.newId();
  ctx.db.transaction((tx) => {
    tx.insert(workouts)
      .values({
        id: workoutId,
        routineId: routine?.id ?? null,
        name: routine?.name ?? 'Workout',
        startedAt: now,
        finishedAt: null,
        notes: null,
        createdAt: now,
        updatedAt: now,
      })
      .run();

    routine?.exercises.forEach((item, position) => {
      const workoutExerciseId = ctx.newId();
      tx.insert(workoutExercises)
        .values({
          id: workoutExerciseId,
          workoutId,
          exerciseId: item.exerciseId,
          position,
          restSeconds: item.restSeconds,
          createdAt: now,
          updatedAt: now,
        })
        .run();
      tx.insert(sets)
        .values(item.sets.map((target, setPosition) => ({ ...emptySet(ctx.newId(), workoutExerciseId, setPosition, now), ...target })))
        .run();
    });
  });
  return workoutId;
}

export function getWorkoutDetail({ db }: RepoContext, workoutId: string): WorkoutDetail | undefined {
  const workout = db.select().from(workouts).where(and(eq(workouts.id, workoutId), isNull(workouts.deletedAt))).get();
  if (!workout) return undefined;

  const exerciseRows = db
    .select({
      id: workoutExercises.id,
      exerciseId: workoutExercises.exerciseId,
      exerciseName: exercises.name,
      equipment: exercises.equipment,
      position: workoutExercises.position,
      restSeconds: workoutExercises.restSeconds,
    })
    .from(workoutExercises)
    .innerJoin(exercises, eq(exercises.id, workoutExercises.exerciseId))
    .where(and(eq(workoutExercises.workoutId, workoutId), isNull(workoutExercises.deletedAt)))
    .orderBy(asc(workoutExercises.position))
    .all();

  const exerciseIds = exerciseRows.map((row) => row.id);
  const setRows =
    exerciseIds.length === 0
      ? []
      : db
          .select()
          .from(sets)
          .where(and(inArray(sets.workoutExerciseId, exerciseIds), isNull(sets.deletedAt)))
          .orderBy(asc(sets.position))
          .all();

  return {
    id: workout.id,
    name: workout.name,
    routineId: workout.routineId,
    startedAt: workout.startedAt,
    finishedAt: workout.finishedAt,
    notes: workout.notes,
    exercises: exerciseRows.map((row) => ({ ...row, sets: setRows.filter((set) => set.workoutExerciseId === row.id) })),
  };
}

export function addExerciseToWorkout(ctx: RepoContext, workoutId: string, exerciseId: string): string {
  const existing = ctx.db
    .select({ id: workoutExercises.id })
    .from(workoutExercises)
    .where(
      and(
        eq(workoutExercises.workoutId, workoutId),
        eq(workoutExercises.exerciseId, exerciseId),
        isNull(workoutExercises.deletedAt),
      ),
    )
    .get();
  if (existing) throw new Error('Exercise is already in this workout');

  const now = ctx.now();
  const id = ctx.newId();
  ctx.db.transaction((tx) => {
    tx.insert(workoutExercises)
      .values({
        id,
        workoutId,
        exerciseId,
        position: nextExercisePosition(tx, workoutId),
        restSeconds: null,
        createdAt: now,
        updatedAt: now,
      })
      .run();
    tx.insert(sets).values(emptySet(ctx.newId(), id, 0, now)).run();
  });
  return id;
}

export function reorderWorkoutExercises(ctx: RepoContext, workoutId: string, orderedIds: string[]): void {
  const current = ctx.db
    .select({ id: workoutExercises.id })
    .from(workoutExercises)
    .where(and(eq(workoutExercises.workoutId, workoutId), isNull(workoutExercises.deletedAt)))
    .all()
    .map((row) => row.id);
  const sameMembers = current.length === orderedIds.length && new Set(orderedIds).size === orderedIds.length && orderedIds.every((id) => current.includes(id));
  if (!sameMembers) throw new Error('Reorder must list every exercise of the workout');

  const now = ctx.now();
  ctx.db.transaction((tx) => {
    orderedIds.forEach((id, position) => {
      tx.update(workoutExercises).set({ position, updatedAt: now }).where(eq(workoutExercises.id, id)).run();
    });
  });
}

export function removeWorkoutExercise(ctx: RepoContext, workoutExerciseId: string): void {
  const now = ctx.now();
  ctx.db.transaction((tx) => {
    tx.update(sets)
      .set({ deletedAt: now, updatedAt: now })
      .where(and(eq(sets.workoutExerciseId, workoutExerciseId), isNull(sets.deletedAt)))
      .run();
    tx.update(workoutExercises).set({ deletedAt: now, updatedAt: now }).where(eq(workoutExercises.id, workoutExerciseId)).run();
  });
}

export function addSet(ctx: RepoContext, workoutExerciseId: string): string {
  const id = ctx.newId();
  ctx.db
    .insert(sets)
    .values(emptySet(id, workoutExerciseId, nextSetPosition(ctx.db, workoutExerciseId), ctx.now()))
    .run();
  return id;
}

export function updateSet(ctx: RepoContext, setId: string, patch: SetPatch): void {
  validatePatch(patch);
  const set = ctx.db.select({ completedAt: sets.completedAt }).from(sets).where(eq(sets.id, setId)).get();
  if (!set) throw new Error('Set not found');
  const next = { ...patch };
  if (set.completedAt !== null) {
    if (next.weightKg === null) next.weightKg = 0;
    if (next.reps !== undefined && (next.reps === null || next.reps < 1)) throw new Error('A checked set needs at least 1 rep');
  }
  ctx.db.update(sets).set({ ...next, updatedAt: ctx.now() }).where(eq(sets.id, setId)).run();
}

export function checkSet(ctx: RepoContext, setId: string, draft: Pick<SetPatch, 'weightKg' | 'reps'>, fallback?: SetFallback): boolean {
  return ctx.db.transaction((tx) => {
    const txContext = { ...ctx, db: tx };
    updateSet(txContext, setId, draft);
    return completeSet(txContext, setId, fallback);
  });
}

export function completeSet(ctx: RepoContext, setId: string, fallback?: SetFallback): boolean {
  const set = ctx.db.select().from(sets).where(eq(sets.id, setId)).get();
  if (!set) throw new Error('Set not found');
  const reps = set.reps ?? fallback?.reps ?? null;
  if (reps === null || reps < 1) return false;
  const weightKg = set.weightKg ?? fallback?.weightKg ?? 0;
  const now = ctx.now();
  ctx.db.update(sets).set({ reps, weightKg, completedAt: now, updatedAt: now }).where(eq(sets.id, setId)).run();
  return true;
}

export function uncompleteSet(ctx: RepoContext, setId: string): void {
  ctx.db.update(sets).set({ completedAt: null, updatedAt: ctx.now() }).where(eq(sets.id, setId)).run();
}

export function removeSet(ctx: RepoContext, setId: string): void {
  const now = ctx.now();
  ctx.db.update(sets).set({ deletedAt: now, updatedAt: now }).where(eq(sets.id, setId)).run();
}

export function finishWorkout(ctx: RepoContext, workoutId: string): void {
  const now = ctx.now();
  ctx.db.transaction((tx) => {
    const exerciseIds = liveExerciseIds(tx, workoutId);
    if (exerciseIds.length > 0) {
      tx.update(sets)
        .set({ deletedAt: now, updatedAt: now })
        .where(and(inArray(sets.workoutExerciseId, exerciseIds), isNull(sets.completedAt), isNull(sets.deletedAt)))
        .run();
      const withSets = new Set(
        tx
          .select({ id: sets.workoutExerciseId })
          .from(sets)
          .where(and(inArray(sets.workoutExerciseId, exerciseIds), isNull(sets.deletedAt)))
          .all()
          .map((row) => row.id),
      );
      const empty = exerciseIds.filter((id) => !withSets.has(id));
      if (empty.length > 0) {
        tx.update(workoutExercises).set({ deletedAt: now, updatedAt: now }).where(inArray(workoutExercises.id, empty)).run();
      }
    }
    tx.update(workouts).set({ finishedAt: now, updatedAt: now }).where(eq(workouts.id, workoutId)).run();
  });
}

export function deleteWorkout(ctx: RepoContext, workoutId: string): void {
  const now = ctx.now();
  ctx.db.transaction((tx) => {
    const exerciseIds = liveExerciseIds(tx, workoutId);
    if (exerciseIds.length > 0) {
      tx.update(sets)
        .set({ deletedAt: now, updatedAt: now })
        .where(and(inArray(sets.workoutExerciseId, exerciseIds), isNull(sets.deletedAt)))
        .run();
      tx.update(workoutExercises).set({ deletedAt: now, updatedAt: now }).where(inArray(workoutExercises.id, exerciseIds)).run();
    }
    tx.update(workouts).set({ deletedAt: now, updatedAt: now }).where(eq(workouts.id, workoutId)).run();
  });
}

export function listFinishedWorkouts({ db }: RepoContext): WorkoutListItem[] {
  const rows = db
    .select({
      id: workouts.id,
      name: workouts.name,
      startedAt: workouts.startedAt,
      finishedAt: workouts.finishedAt,
      workoutExerciseId: workoutExercises.id,
      exerciseId: workoutExercises.exerciseId,
      exerciseName: exercises.name,
      position: sets.position,
      weightKg: sets.weightKg,
      reps: sets.reps,
      type: sets.type,
      completedAt: sets.completedAt,
    })
    .from(workouts)
    .leftJoin(workoutExercises, and(eq(workoutExercises.workoutId, workouts.id), isNull(workoutExercises.deletedAt)))
    .leftJoin(exercises, eq(exercises.id, workoutExercises.exerciseId))
    .leftJoin(sets, and(eq(sets.workoutExerciseId, workoutExercises.id), isNull(sets.deletedAt)))
    .where(and(isNotNull(workouts.finishedAt), isNull(workouts.deletedAt)))
    .orderBy(desc(workouts.startedAt), asc(workoutExercises.position), asc(sets.position))
    .all();

  const byId = new Map<string, WorkoutListItem>();
  const exercisesById = new Map<string, WorkoutListExercise>();
  for (const row of rows) {
    const item = byId.get(row.id) ?? {
      id: row.id,
      name: row.name,
      startedAt: row.startedAt,
      finishedAt: row.finishedAt ?? row.startedAt,
      exercises: [],
    };
    byId.set(row.id, item);
    if (row.workoutExerciseId === null || row.exerciseId === null || row.exerciseName === null) continue;
    let exercise = exercisesById.get(row.workoutExerciseId);
    if (!exercise) {
      exercise = { id: row.workoutExerciseId, exerciseId: row.exerciseId, exerciseName: row.exerciseName, sets: [] };
      exercisesById.set(row.workoutExerciseId, exercise);
      item.exercises.push(exercise);
    }
    if (row.position !== null && row.type !== null) {
      exercise.sets.push({ position: row.position, weightKg: row.weightKg, reps: row.reps, type: row.type, completedAt: row.completedAt });
    }
  }
  return [...byId.values()];
}
