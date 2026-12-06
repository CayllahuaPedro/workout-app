import type { RecordKind } from '@workout/domain';
import { formatKg } from '../../ui/format';
import type { StringKey } from '../../i18n/strings';

export const RECORD_LABEL_KEYS: Record<RecordKind, StringKey> = {
  maxWeightKg: 'record.maxWeightKg',
  estimatedOneRepMax: 'record.estimatedOneRepMax',
  bestSetVolume: 'record.bestSetVolume',
  maxReps: 'record.maxReps',
};

export function formatRecord(kind: RecordKind, value: number | null, repsUnit = 'reps'): string {
  if (value === null) return '—';
  return kind === 'maxReps' ? `${value} ${repsUnit}` : formatKg(value);
}
