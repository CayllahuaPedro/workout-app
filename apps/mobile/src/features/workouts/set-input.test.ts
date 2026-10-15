import { describe, expect, it } from 'vitest';
import { formatInput, nextSetType, parseReps, parseWeight, setLabels } from './set-input';

describe('parseWeight', () => {
  it('accepts a comma as decimal separator', () => {
    expect(parseWeight('82,5')).toBe(82.5);
  });

  it('accepts a dot as decimal separator', () => {
    expect(parseWeight(' 82.5 ')).toBe(82.5);
  });

  it('returns null for empty, negative or invalid input', () => {
    expect(parseWeight('')).toBeNull();
    expect(parseWeight('-5')).toBeNull();
    expect(parseWeight('abc')).toBeNull();
  });
});

describe('parseReps', () => {
  it('accepts whole numbers only', () => {
    expect(parseReps('8')).toBe(8);
    expect(parseReps('8.5')).toBeNull();
    expect(parseReps('')).toBeNull();
  });
});

describe('formatInput', () => {
  it('renders null as an empty field', () => {
    expect(formatInput(null)).toBe('');
    expect(formatInput(82.5)).toBe('82.5');
  });
});

describe('nextSetType', () => {
  it('cycles normal, warmup, drop, failure', () => {
    expect(nextSetType('normal')).toBe('warmup');
    expect(nextSetType('warmup')).toBe('drop');
    expect(nextSetType('drop')).toBe('failure');
    expect(nextSetType('failure')).toBe('normal');
  });
});

describe('setLabels', () => {
  it('numbers working sets and marks special ones', () => {
    expect(setLabels([{ type: 'warmup' }, { type: 'normal' }, { type: 'normal' }, { type: 'drop' }, { type: 'failure' }])).toEqual([
      'W',
      '1',
      '2',
      'D',
      'F',
    ]);
  });
});
