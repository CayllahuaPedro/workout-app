import { describe, expect, it } from 'vitest';
import { toggleFilter } from './toggle-filter';

describe('toggleFilter', () => {
  it('selects a new value', () => {
    expect(toggleFilter<string>(undefined, 'chest')).toBe('chest');
    expect(toggleFilter<string>('back', 'chest')).toBe('chest');
  });

  it('clears when tapping the selected value', () => {
    expect(toggleFilter<string>('chest', 'chest')).toBeUndefined();
  });

  it('clears when tapping All', () => {
    expect(toggleFilter<string>('chest', undefined)).toBeUndefined();
  });
});
