import { describe, expect, it } from 'vitest';
import { computeSessionMetrics, totalVolume } from './metrics';
import { aSession, aSet } from './test-builders';

describe('computeSessionMetrics', () => {
  it('returns null when no set counts', () => {
    expect(computeSessionMetrics(aSession({ sets: [aSet({ type: 'warmup' })] }))).toBeNull();
  });

  it('computes every metric from counting sets only', () => {
    const session = aSession({
      sets: [
        aSet({ position: 0, weightKg: 60, reps: 10, type: 'warmup' }),
        aSet({ position: 1, weightKg: 100, reps: 5 }),
        aSet({ position: 2, weightKg: 90, reps: 8 }),
      ],
    });

    const metrics = computeSessionMetrics(session);

    expect(metrics).toMatchObject({ maxWeightKg: 100, bestSetVolume: 720, maxReps: 8, volume: 1220 });
    expect(metrics?.estimatedOneRepMax).toBeCloseTo(116.667, 3);
  });

  it('leaves the 1RM estimate null when every set exceeds 12 reps', () => {
    const metrics = computeSessionMetrics(aSession({ sets: [aSet({ weightKg: 40, reps: 15 })] }));
    expect(metrics).toMatchObject({ estimatedOneRepMax: null, maxReps: 15, volume: 600 });
  });
});

describe('totalVolume', () => {
  it('sums the volume of every session and ignores sessions without counting sets', () => {
    const sessions = [
      aSession({ sets: [aSet({ weightKg: 100, reps: 5 })] }),
      aSession({ sets: [aSet({ weightKg: 50, reps: 10 })] }),
      aSession({ finishedAt: null }),
    ];
    expect(totalVolume(sessions)).toBe(1000);
  });
});
