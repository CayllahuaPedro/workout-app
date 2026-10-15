import type { RecordKind } from '@workout/domain';
import { formatKg } from '../../ui/format';

export const RECORD_LABELS: Record<RecordKind, string> = {
  maxWeightKg: 'Max weight',
  estimatedOneRepMax: 'Estimated 1RM',
  bestSetVolume: 'Best set volume',
  maxReps: 'Max reps',
};

export function formatRecord(kind: RecordKind, value: number | null): string {
  if (value === null) return '—';
  return kind === 'maxReps' ? `${value} reps` : formatKg(value);
}
