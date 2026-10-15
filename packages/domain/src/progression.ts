import { computeSessionMetrics } from './metrics';
import type { ExerciseSession } from './types';

export type ProgressionMetric = 'estimatedOneRepMax' | 'maxWeightKg' | 'volume';

export interface ProgressionPoint {
  workoutId: string;
  date: Date;
  value: number;
}

export function buildProgressionSeries(sessions: ExerciseSession[], metric: ProgressionMetric): ProgressionPoint[] {
  return [...sessions]
    .sort((a, b) => a.startedAt - b.startedAt)
    .flatMap((session) => {
      const value = computeSessionMetrics(session)?.[metric] ?? null;
      return value === null ? [] : [{ workoutId: session.workoutId, date: new Date(session.startedAt), value }];
    });
}
