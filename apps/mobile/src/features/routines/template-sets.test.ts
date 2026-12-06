import { describe, expect, it } from 'vitest';
import { appendTemplateSet } from './template-sets';

describe('appendTemplateSet', () => {
  it('copies the values of the last set into the new one', () => {
    expect(appendTemplateSet([{ weightKg: 25, reps: 12 }, { weightKg: 30, reps: 10 }])).toEqual([
      { weightKg: 25, reps: 12 },
      { weightKg: 30, reps: 10 },
      { weightKg: 30, reps: 10 },
    ]);
  });

  it('adds a blank set when there is none to copy', () => {
    expect(appendTemplateSet([])).toEqual([{ weightKg: null, reps: null }]);
  });
});
