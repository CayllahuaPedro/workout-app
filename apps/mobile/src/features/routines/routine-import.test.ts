import { describe, expect, it } from 'vitest';
import { buildImportedRoutines, parseRoutineImport } from './routine-import';

const TEXT = `
# Day 1 - Quads
Smith Machine Squat | 3 | 10 | 150
Lateral Raise | 2 | 15

# Day 2
Lat Pulldown | 3 | 12 | 150
`;

describe('parseRoutineImport', () => {
  it('reads routines, exercises, sets, reps and optional rest', () => {
    expect(parseRoutineImport(TEXT)).toEqual({
      routines: [
        {
          name: 'Day 1 - Quads',
          items: [
            { exercise: 'Smith Machine Squat', sets: 3, reps: 10, restSeconds: 150 },
            { exercise: 'Lateral Raise', sets: 2, reps: 15, restSeconds: null },
          ],
        },
        { name: 'Day 2', items: [{ exercise: 'Lat Pulldown', sets: 3, reps: 12, restSeconds: 150 }] },
      ],
      errors: [],
    });
  });

  it('reports lines it cannot read with their line number', () => {
    expect(parseRoutineImport('# A\nSquat | x | 10\nCurl | 2 | 10').errors).toEqual(['Line 2: Squat | x | 10']);
    expect(parseRoutineImport('Curl | 2 | 10').errors).toEqual(['Line 1: Curl | 2 | 10']);
  });
});

describe('buildImportedRoutines', () => {
  const library = [
    { id: 'sq', name: 'Smith Machine Squat' },
    { id: 'lr', name: 'Lateral Raise' },
  ];

  it('matches exercise names ignoring case and builds sets with the target reps', () => {
    const { routines, missing } = buildImportedRoutines(parseRoutineImport('# A\nsmith machine squat | 2 | 10 | 150').routines, library);
    expect(missing).toEqual([]);
    expect(routines).toEqual([
      {
        name: 'A',
        notes: null,
        exercises: [{ exerciseId: 'sq', restSeconds: 150, sets: [{ weightKg: null, reps: 10 }, { weightKg: null, reps: 10 }] }],
      },
    ]);
  });

  it('lists exercises that are not in the library', () => {
    expect(buildImportedRoutines(parseRoutineImport(TEXT).routines, library).missing).toEqual(['Lat Pulldown']);
  });
});
