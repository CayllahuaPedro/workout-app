import { detectNewRecords, totalVolume, type ExerciseSession, type RecordKind } from '@workout/domain';
import type { RepoContext } from '../../db/context';
import { getExerciseSessions } from '../exercises/exercise-history';
import { getWorkoutDetail } from './workout-repository';

export interface NewRecordEntry {
  exerciseId: string;
  exerciseName: string;
  kinds: RecordKind[];
}

export interface WorkoutSummary {
  workoutId: string;
  name: string;
  durationMs: number;
  totalVolume: number;
  completedSets: number;
  newRecords: NewRecordEntry[];
}

export function getWorkoutSummary(ctx: RepoContext, workoutId: string): WorkoutSummary | undefined {
  const workout = getWorkoutDetail(ctx, workoutId);
  if (!workout || workout.finishedAt === null) return undefined;

  const currentSessions: ExerciseSession[] = [];
  const newRecords: NewRecordEntry[] = [];
  for (const exercise of workout.exercises) {
    const sessions = getExerciseSessions(ctx, exercise.exerciseId);
    const current = sessions.find((session) => session.workoutId === workoutId);
    if (!current) continue;
    currentSessions.push(current);
    const earlier = sessions.filter((session) => session.workoutId !== workoutId && session.startedAt < workout.startedAt);
    const kinds = detectNewRecords(current, earlier);
    if (kinds.length > 0) newRecords.push({ exerciseId: exercise.exerciseId, exerciseName: exercise.exerciseName, kinds });
  }

  return {
    workoutId,
    name: workout.name,
    durationMs: workout.finishedAt - workout.startedAt,
    totalVolume: totalVolume(currentSessions),
    completedSets: workout.exercises.flatMap((exercise) => exercise.sets).filter((set) => set.completedAt !== null).length,
    newRecords,
  };
}
