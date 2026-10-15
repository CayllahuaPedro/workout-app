import type { ExerciseSession } from './types';

export interface PreviousSet {
  weightKg: number;
  reps: number;
}

export function findPreviousSets(sessions: ExerciseSession[]): PreviousSet[] {
  const latest = sessions
    .filter((session) => session.finishedAt !== null)
    .reduce<ExerciseSession | undefined>((best, session) => (!best || session.startedAt > best.startedAt ? session : best), undefined);

  return [...(latest?.sets ?? [])]
    .sort((a, b) => a.position - b.position)
    .flatMap((set) =>
      set.completedAt !== null && set.weightKg !== null && set.reps !== null ? [{ weightKg: set.weightKg, reps: set.reps }] : [],
    );
}
