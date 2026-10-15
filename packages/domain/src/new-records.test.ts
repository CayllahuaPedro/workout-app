import { describe, expect, it } from 'vitest';
import { detectNewRecords } from './new-records';
import { aSession, aSet } from './test-builders';

describe('detectNewRecords', () => {
  const earlier = [aSession({ workoutId: 'old', sets: [aSet({ weightKg: 100, reps: 5 })] })];

  it('reports the metrics that beat every earlier session', () => {
    const current = aSession({ workoutId: 'new', sets: [aSet({ weightKg: 105, reps: 5 })] });
    expect(detectNewRecords(current, earlier)).toEqual(['maxWeightKg', 'estimatedOneRepMax', 'bestSetVolume']);
  });

  it('does not report ties', () => {
    const current = aSession({ workoutId: 'new', sets: [aSet({ weightKg: 100, reps: 5 })] });
    expect(detectNewRecords(current, earlier)).toEqual([]);
  });

  it('does not report records on the first session of an exercise', () => {
    expect(detectNewRecords(aSession(), [])).toEqual([]);
  });

  it('returns nothing when the current session has no counting sets', () => {
    const current = aSession({ sets: [aSet({ weightKg: 300, type: 'warmup' })] });
    expect(detectNewRecords(current, earlier)).toEqual([]);
  });
});
