import { computeSessionMetrics, maxOfNullable } from './metrics';
import type { ExerciseSession } from './types';

export const RECORD_KINDS = ['maxWeightKg', 'estimatedOneRepMax', 'bestSetVolume', 'maxReps'] as const;

export type RecordKind = (typeof RECORD_KINDS)[number];

export type ExerciseRecords = Record<RecordKind, number | null>;

export function computeExerciseRecords(sessions: ExerciseSession[]): ExerciseRecords {
  const records: ExerciseRecords = { maxWeightKg: null, estimatedOneRepMax: null, bestSetVolume: null, maxReps: null };
  for (const session of sessions) {
    const metrics = computeSessionMetrics(session);
    if (!metrics) continue;
    for (const kind of RECORD_KINDS) {
      records[kind] = maxOfNullable(records[kind], metrics[kind]);
    }
  }
  return records;
}
