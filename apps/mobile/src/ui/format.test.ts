import { describe, expect, it } from 'vitest';
import { formatClock, formatDuration, formatKg, formatShortDate } from './format';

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
});
