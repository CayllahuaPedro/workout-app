import { describe, expect, it } from 'vitest';
import { estimateOneRepMax } from './one-rep-max';

describe('estimateOneRepMax', () => {
  it('returns the weight itself for a single rep', () => {
    expect(estimateOneRepMax(100, 1)).toBe(100);
  });

  it('applies the Epley formula for multiple reps', () => {
    expect(estimateOneRepMax(100, 10)).toBeCloseTo(133.333, 3);
  });

  it('accepts up to 12 reps', () => {
    expect(estimateOneRepMax(100, 12)).toBeCloseTo(140, 5);
  });

  it('returns null above 12 reps', () => {
    expect(estimateOneRepMax(100, 13)).toBeNull();
  });

  it('returns null for zero reps', () => {
    expect(estimateOneRepMax(100, 0)).toBeNull();
  });
});
