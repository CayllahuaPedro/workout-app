import { describe, expect, it } from 'vitest';
import { routineSummaryLine } from './routine-summary-line';

describe('routineSummaryLine', () => {
  it('lists each exercise with its target sets', () => {
    expect(
      routineSummaryLine(
        [
          { name: 'Lat Pulldown (Cable)', targetSets: 4 },
          { name: 'Seated Row', targetSets: 3 },
        ],
        'No exercises yet',
      ),
    ).toBe('4 x Lat Pulldown (Cable), 3 x Seated Row');
  });

  it('maps exercise names through the display mapper', () => {
    expect(routineSummaryLine([{ name: 'Seated Row', targetSets: 3 }], 'No exercises yet', (name) => name.toUpperCase())).toBe('3 x SEATED ROW');
  });

  it('says so when the routine has no exercises', () => {
    expect(routineSummaryLine([], 'Todavía sin ejercicios')).toBe('Todavía sin ejercicios');
  });
});
