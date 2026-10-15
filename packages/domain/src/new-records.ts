import { computeSessionMetrics } from './metrics';
import { computeExerciseRecords, RECORD_KINDS, type RecordKind } from './records';
import type { ExerciseSession } from './types';

export function detectNewRecords(current: ExerciseSession, earlier: ExerciseSession[]): RecordKind[] {
  const metrics = computeSessionMetrics(current);
  if (!metrics) return [];
  const best = computeExerciseRecords(earlier);
  return RECORD_KINDS.filter((kind) => {
    const previous = best[kind];
    const value = metrics[kind];
    return previous !== null && value !== null && value > previous;
  });
}
