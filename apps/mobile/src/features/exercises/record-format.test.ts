import { describe, expect, it } from 'vitest';
import { formatRecord, RECORD_LABELS } from './record-format';

describe('record format', () => {
  it('labels every record kind', () => {
    expect(RECORD_LABELS).toEqual({
      maxWeightKg: 'Max weight',
      estimatedOneRepMax: 'Estimated 1RM',
      bestSetVolume: 'Best set volume',
      maxReps: 'Max reps',
    });
  });

  it('formats weights in kilograms and reps as reps', () => {
    expect(formatRecord('estimatedOneRepMax', 116.6667)).toBe('116.7 kg');
    expect(formatRecord('maxReps', 12)).toBe('12 reps');
  });

  it('shows a dash for missing records', () => {
    expect(formatRecord('maxWeightKg', null)).toBe('—');
  });
});
