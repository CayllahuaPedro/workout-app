import { describe, expect, it } from 'vitest';
import { durationDigitsToSeconds, formatDurationDigits, secondsToDurationDigits, stepDuration } from './duration-input';

describe('duration digits', () => {
  it('reads the last two digits as seconds and the rest as minutes', () => {
    expect(durationDigitsToSeconds('130')).toBe(90);
    expect(durationDigitsToSeconds('90')).toBe(90);
    expect(durationDigitsToSeconds('')).toBe(0);
  });

  it('turns seconds back into digits', () => {
    expect(secondsToDurationDigits(90)).toBe('130');
    expect(secondsToDurationDigits(45)).toBe('45');
  });

  it('formats digits as a clock while typing', () => {
    expect(formatDurationDigits('130')).toBe('1:30');
    expect(formatDurationDigits('5')).toBe('0:05');
    expect(formatDurationDigits('')).toBe('0:00');
  });

  it('steps by seconds and never below zero', () => {
    expect(stepDuration('130', 15)).toBe('145');
    expect(stepDuration('10', -15)).toBe('0');
  });
});
