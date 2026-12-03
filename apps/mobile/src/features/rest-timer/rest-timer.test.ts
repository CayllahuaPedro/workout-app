import { describe, expect, it } from 'vitest';
import { adjustRestTimer, endedJustNow, remainingFraction, remainingSeconds, startRestTimer } from './rest-timer';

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

describe('remainingFraction', () => {
  it('goes from 1 at start to 0 at the end, clamped', () => {
    const timer = startRestTimer(100, 0);
    expect(remainingFraction(timer, 0)).toBe(1);
    expect(remainingFraction(timer, 25_000)).toBe(0.75);
    expect(remainingFraction(timer, 200_000)).toBe(0);
    expect(remainingFraction({ endsAt: 200_000, durationSeconds: 100 }, 0)).toBe(1);
  });
});

describe('endedJustNow', () => {
  it('is true only within 1.5 s after the end', () => {
    const timer = startRestTimer(60, 0);
    expect(endedJustNow(timer, 60_000)).toBe(true);
    expect(endedJustNow(timer, 61_400)).toBe(true);
    expect(endedJustNow(timer, 61_600)).toBe(false);
    expect(endedJustNow(timer, 59_000)).toBe(false);
  });
});
