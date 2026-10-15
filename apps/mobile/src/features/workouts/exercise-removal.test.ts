import { describe, expect, it } from 'vitest';
import { needsRemovalConfirmation } from './exercise-removal';

describe('needsRemovalConfirmation', () => {
  it('asks before removing an exercise with checked sets', () => {
    expect(needsRemovalConfirmation({ sets: [{ completedAt: null }, { completedAt: 1 }] })).toBe(true);
  });

  it('removes an exercise without checked sets right away', () => {
    expect(needsRemovalConfirmation({ sets: [{ completedAt: null }] })).toBe(false);
  });
});
