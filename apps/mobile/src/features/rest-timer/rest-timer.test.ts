import { describe, expect, it } from 'vitest';
import { adjustRestTimer, remainingSeconds, startRestTimer } from './rest-timer';

describe('rest timer', () => {
  it('starts a timer ending after the duration', () => {
    expect(startRestTimer(90, 1_000)).toEqual({ endsAt: 91_000, durationSeconds: 90 });
  });

  it('reports remaining seconds rounded up', () => {
    const timer = startRestTimer(90, 1_000);
    expect(remainingSeconds(timer, 1_500)).toBe(90);
    expect(remainingSeconds(timer, 90_001)).toBe(1);
  });

  it('reports zero without a timer or after the end', () => {
    expect(remainingSeconds(null, 0)).toBe(0);
    expect(remainingSeconds(startRestTimer(10, 0), 20_000)).toBe(0);
  });

  it('extends and shortens a running timer', () => {
    const timer = startRestTimer(90, 0);
    expect(adjustRestTimer(timer, 15, 0)).toEqual({ endsAt: 105_000, durationSeconds: 105 });
    expect(adjustRestTimer(timer, -15, 0)).toEqual({ endsAt: 75_000, durationSeconds: 75 });
  });

  it('ends the timer when shortened past now', () => {
    expect(adjustRestTimer(startRestTimer(10, 0), -15, 0)).toBeNull();
  });
});
