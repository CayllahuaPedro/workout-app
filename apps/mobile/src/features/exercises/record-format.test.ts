import { describe, expect, it } from 'vitest';
import { en } from '../../i18n/strings';
import { formatRecord, RECORD_LABEL_KEYS } from './record-format';

describe('record format', () => {
  it('labels every record kind', () => {
    expect(Object.fromEntries(Object.entries(RECORD_LABEL_KEYS).map(([kind, key]) => [kind, en[key]]))).toEqual({
      maxWeightKg: 'Max weight',
      estimatedOneRepMax: 'Estimated 1RM',
      bestSetVolume: 'Best set volume',
      maxReps: 'Max reps',
    });
  });

  it('formats weights in kilograms and reps as reps', () => {
    expect(formatRecord('estimatedOneRepMax', 116.6667)).toBe('116.7 kg');
    expect(formatRecord('maxReps', 12)).toBe('12 reps');
    expect(formatRecord('maxReps', 12, 'repeticiones')).toBe('12 repeticiones');
  });

  it('shows a dash for missing records', () => {
    expect(formatRecord('maxWeightKg', null)).toBe('—');
  });
});
