import { countingSets } from './counting';
import { estimateOneRepMax } from './one-rep-max';
import type { ExerciseSession } from './types';

export interface SessionMetrics {
  maxWeightKg: number;
  estimatedOneRepMax: number | null;
  bestSetVolume: number;
  maxReps: number;
  volume: number;
}

export function maxOfNullable(a: number | null, b: number | null): number | null {
  if (a === null) return b;
  if (b === null) return a;
  return Math.max(a, b);
}

export function computeSessionMetrics(session: ExerciseSession): SessionMetrics | null {
  const sets = countingSets(session);
  if (sets.length === 0) return null;

  return sets.reduce<SessionMetrics>(
    (metrics, set) => {
      const setVolume = set.weightKg * set.reps;
      return {
        maxWeightKg: Math.max(metrics.maxWeightKg, set.weightKg),
        estimatedOneRepMax: maxOfNullable(metrics.estimatedOneRepMax, estimateOneRepMax(set.weightKg, set.reps)),
        bestSetVolume: Math.max(metrics.bestSetVolume, setVolume),
        maxReps: Math.max(metrics.maxReps, set.reps),
        volume: metrics.volume + setVolume,
      };
    },
    { maxWeightKg: 0, estimatedOneRepMax: null, bestSetVolume: 0, maxReps: 0, volume: 0 },
  );
}

export function totalVolume(sessions: ExerciseSession[]): number {
  return sessions.reduce((sum, session) => sum + (computeSessionMetrics(session)?.volume ?? 0), 0);
}
