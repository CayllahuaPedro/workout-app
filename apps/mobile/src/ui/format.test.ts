import { describe, expect, it } from 'vitest';
import { formatClock, formatDateTime, formatDuration, formatKg, formatMonthTitle, formatSetResult, formatShortDate } from './format';

describe('format', () => {
  it('formats kilograms without needless decimals', () => {
    expect(formatKg(80)).toBe('80 kg');
    expect(formatKg(82.5)).toBe('82.5 kg');
    expect(formatKg(116.6667)).toBe('116.7 kg');
  });

  it('formats durations in hours and minutes', () => {
    expect(formatDuration(45 * 60_000)).toBe('45m');
    expect(formatDuration(75 * 60_000)).toBe('1h 15m');
  });

  it('formats a short calendar date', () => {
    expect(formatShortDate(new Date(2026, 1, 9, 18, 30).getTime())).toBe('9 Feb 2026');
  });

  it('formats a short calendar date in Spanish', () => {
    expect(formatShortDate(new Date(2026, 1, 9, 18, 30).getTime(), 'es').toLowerCase()).toContain('feb');
  });

  it('formats a countdown clock', () => {
    expect(formatClock(5)).toBe('0:05');
    expect(formatClock(125)).toBe('2:05');
  });

  it('formats a full date with time', () => {
    const ms = new Date(2026, 2, 3, 11, 30).getTime();
    expect(formatDateTime(ms)).toBe('Tuesday, 3 March 2026, 11:30');
    expect(formatDateTime(ms, 'es')).toBe('martes, 3 de marzo de 2026, 11:30');
  });

  it('formats a month title with the year only outside the current year', () => {
    const now = new Date(2026, 5, 1).getTime();
    expect(formatMonthTitle(new Date(2026, 2, 1).getTime(), 'en', now)).toBe('March');
    expect(formatMonthTitle(new Date(2026, 2, 1).getTime(), 'es', now)).toBe('Marzo');
    expect(formatMonthTitle(new Date(2025, 11, 1).getTime(), 'en', now)).toBe('December 2025');
    expect(formatMonthTitle(new Date(2025, 11, 1).getTime(), 'es', now)).toBe('Diciembre 2025');
  });

  it('formats a set result with or without weight', () => {
    expect(formatSetResult({ weightKg: 15, reps: 10 })).toBe('15 kg × 10');
    expect(formatSetResult({ weightKg: 82.5, reps: 5 })).toBe('82.5 kg × 5');
    expect(formatSetResult({ weightKg: null, reps: 10 })).toBe('× 10');
    expect(formatSetResult({ weightKg: 0, reps: 10 })).toBe('× 10');
  });
});
