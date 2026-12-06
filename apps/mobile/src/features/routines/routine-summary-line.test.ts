import { describe, expect, it } from 'vitest';
import { routineSummaryLine } from './routine-summary-line';

describe('routineSummaryLine', () => {
  it('lists each exercise with its target sets', () => {
    expect(
      routineSummaryLine([
        { name: 'Lat Pulldown (Cable)', targetSets: 4 },
        { name: 'Seated Row', targetSets: 3 },
      ]),
    ).toBe('4 x Lat Pulldown (Cable), 3 x Seated Row');
  });

  it('says so when the routine has no exercises', () => {
    expect(routineSummaryLine([])).toBe('No exercises yet');
  });
});
