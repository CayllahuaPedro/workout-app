import { findPreviousSets, type ExerciseSession, type PreviousSet } from '@workout/domain';
import { and, asc, eq, isNull } from 'drizzle-orm';
import type { RepoContext } from '../../db/context';
import { sets, workoutExercises, workouts } from '../../db/schema';

export function getExerciseSessions({ db }: RepoContext, exerciseId: string): ExerciseSession[] {
  const rows = db
    .select({
      workoutExerciseId: workoutExercises.id,
      workoutId: workouts.id,
      startedAt: workouts.startedAt,
      finishedAt: workouts.finishedAt,
      position: sets.position,
      weightKg: sets.weightKg,
      reps: sets.reps,
      type: sets.type,
      completedAt: sets.completedAt,
    })
    .from(workoutExercises)
    .innerJoin(workouts, eq(workouts.id, workoutExercises.workoutId))
    .leftJoin(sets, and(eq(sets.workoutExerciseId, workoutExercises.id), isNull(sets.deletedAt)))
    .where(and(eq(workoutExercises.exerciseId, exerciseId), isNull(workoutExercises.deletedAt), isNull(workouts.deletedAt)))
    .orderBy(asc(workouts.startedAt), asc(sets.position))
    .all();

  const sessions = new Map<string, ExerciseSession>();
  for (const row of rows) {
    const session = sessions.get(row.workoutExerciseId) ?? {
      workoutId: row.workoutId,
      startedAt: row.startedAt,
      finishedAt: row.finishedAt,
      sets: [],
    };
    if (row.position !== null && row.type !== null) {
      session.sets.push({ position: row.position, weightKg: row.weightKg, reps: row.reps, type: row.type, completedAt: row.completedAt });
    }
    sessions.set(row.workoutExerciseId, session);
  }
  return [...sessions.values()];
}

export function getPreviousSets(
  ctx: RepoContext,
  exerciseId: string,
  before: { workoutId: string; startedAt: number },
): PreviousSet[] {
  const earlier = getExerciseSessions(ctx, exerciseId).filter(
    (session) => session.workoutId !== before.workoutId && session.startedAt < before.startedAt,
  );
  return findPreviousSets(earlier);
}
