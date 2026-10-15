import type { CountingSet, ExerciseSession, LoggedSet } from './types';

export function isCountingSet(set: LoggedSet): set is CountingSet {
  return (
    set.completedAt !== null &&
    set.type !== 'warmup' &&
    set.weightKg !== null &&
    set.reps !== null &&
    set.reps >= 1
  );
}

export function countingSets(session: ExerciseSession): CountingSet[] {
  if (session.finishedAt === null) return [];
  return session.sets.filter(isCountingSet);
}
