import { describe, expect, it } from 'vitest';
import { buildProgressionSeries } from './progression';
import { aSession, aSet } from './test-builders';

describe('buildProgressionSeries', () => {
  it('builds one point per finished session ordered by date', () => {
    const sessions = [
      aSession({ workoutId: 'b', startedAt: 2_000, sets: [aSet({ weightKg: 110 })] }),
      aSession({ workoutId: 'a', startedAt: 1_000, sets: [aSet({ weightKg: 100 })] }),
    ];

    expect(buildProgressionSeries(sessions, 'maxWeightKg')).toEqual([
      { workoutId: 'a', date: new Date(1_000), value: 100 },
      { workoutId: 'b', date: new Date(2_000), value: 110 },
    ]);
  });

  it('skips sessions without a value for the metric', () => {
    const sessions = [
      aSession({ workoutId: 'high-reps', sets: [aSet({ reps: 15 })] }),
      aSession({ workoutId: 'unfinished', finishedAt: null }),
    ];
    expect(buildProgressionSeries(sessions, 'estimatedOneRepMax')).toEqual([]);
  });
});
