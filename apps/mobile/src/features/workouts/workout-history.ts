import {
  computeSessionMetrics,
  estimateOneRepMax,
  maxOfNullable,
  RECORD_KINDS,
  totalVolume,
  type ExerciseRecords,
  type ExerciseSession,
  type LoggedSet,
} from '@workout/domain';
import type { WorkoutListItem } from './workout-repository';

export interface SetResult {
  weightKg: number | null;
  reps: number;
}

export interface HistoryExerciseLine {
  id: string;
  exerciseName: string;
  setCount: number;
  bestSet: SetResult | null;
}

export interface HistoryEntry {
  id: string;
  name: string;
  startedAt: number;
  durationMs: number;
  volume: number;
  recordCount: number;
  exercises: HistoryExerciseLine[];
}

export interface MonthSection<T> {
  key: string;
  monthStart: number;
  data: T[];
}

function isCompleted(set: LoggedSet): set is LoggedSet & { reps: number } {
  return set.completedAt !== null && set.reps !== null && set.reps >= 1;
}

function rank(set: LoggedSet & { reps: number }): [number, number, number] {
  const weight = set.weightKg ?? 0;
  return [estimateOneRepMax(weight, set.reps) ?? 0, weight, set.reps];
}

function outranks(a: [number, number, number], b: [number, number, number]): boolean {
  for (let index = 0; index < a.length; index++) {
    if (a[index] !== b[index]) return a[index]! > b[index]!;
  }
  return false;
}

export function bestSet(sets: LoggedSet[]): SetResult | null {
  let best: (LoggedSet & { reps: number }) | null = null;
  for (const set of sets) {
    if (!isCompleted(set)) continue;
    if (!best || outranks(rank(set), rank(best))) best = set;
  }
  return best && { weightKg: best.weightKg, reps: best.reps };
}

function sessionsOf(workout: WorkoutListItem): { exerciseId: string; session: ExerciseSession }[] {
  return workout.exercises.map((exercise) => ({
    exerciseId: exercise.exerciseId,
    session: { workoutId: workout.id, startedAt: workout.startedAt, finishedAt: workout.finishedAt, sets: exercise.sets },
  }));
}

export function countNewRecords(workouts: WorkoutListItem[]): Map<string, number> {
  const bestByExercise = new Map<string, ExerciseRecords>();
  const counts = new Map<string, number>();
  for (const workout of [...workouts].sort((a, b) => a.startedAt - b.startedAt)) {
    let count = 0;
    for (const { exerciseId, session } of sessionsOf(workout)) {
      const metrics = computeSessionMetrics(session);
      if (!metrics) continue;
      const best = bestByExercise.get(exerciseId) ?? { maxWeightKg: null, estimatedOneRepMax: null, bestSetVolume: null, maxReps: null };
      for (const kind of RECORD_KINDS) {
        const previous = best[kind];
        const value = metrics[kind];
        if (previous !== null && value !== null && value > previous) count++;
      }
      bestByExercise.set(
        exerciseId,
        Object.fromEntries(RECORD_KINDS.map((kind) => [kind, maxOfNullable(best[kind], metrics[kind])])) as ExerciseRecords,
      );
    }
    counts.set(workout.id, count);
  }
  return counts;
}

export function buildHistoryEntries(workouts: WorkoutListItem[]): HistoryEntry[] {
  const records = countNewRecords(workouts);
  return workouts.map((workout) => ({
    id: workout.id,
    name: workout.name,
    startedAt: workout.startedAt,
    durationMs: workout.finishedAt - workout.startedAt,
    volume: totalVolume(sessionsOf(workout).map(({ session }) => session)),
    recordCount: records.get(workout.id) ?? 0,
    exercises: workout.exercises.map((exercise) => ({
      id: exercise.id,
      exerciseName: exercise.exerciseName,
      setCount: exercise.sets.filter((set) => set.completedAt !== null).length,
      bestSet: bestSet(exercise.sets),
    })),
  }));
}

export function groupByMonth<T extends { startedAt: number }>(items: T[]): MonthSection<T>[] {
  const sections: MonthSection<T>[] = [];
  for (const item of items) {
    const date = new Date(item.startedAt);
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    const last = sections.at(-1);
    if (last?.key === key) last.data.push(item);
    else sections.push({ key, monthStart: new Date(date.getFullYear(), date.getMonth(), 1).getTime(), data: [item] });
  }
  return sections;
}
