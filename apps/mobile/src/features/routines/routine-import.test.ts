import { describe, expect, it } from 'vitest';
import { buildImportedRoutines, importedExerciseNames, importKey, parseRoutineImport, suggestExerciseMatch } from './routine-import';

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

describe('importedExerciseNames', () => {
  it('lists each imported exercise once, ignoring case and accents', () => {
    const { routines } = parseRoutineImport('# A\nPress Banca | 3 | 8\npress banca | 2 | 10\n# B\nSentadilla | 3 | 5\nPréss banca | 1 | 1');
    expect(importedExerciseNames(routines)).toEqual(['Press Banca', 'Sentadilla']);
  });
});

describe('suggestExerciseMatch', () => {
  const library = [
    { id: 'bench', names: ['Bench Press', 'Press de banca'] },
    { id: 'incline', names: ['Incline Bench Press', 'Press de banca inclinado'] },
    { id: 'lr', names: ['Lateral Raise', 'Elevaciones laterales'] },
  ];

  it('prefers an exact match in any language, ignoring case and accents', () => {
    expect(suggestExerciseMatch('press de BANCA', library)).toBe('bench');
    expect(suggestExerciseMatch('bench press', library)).toBe('bench');
  });

  it('falls back to the closest fuzzy match', () => {
    expect(suggestExerciseMatch('Elevacion lateral', library)).toBe('lr');
    expect(suggestExerciseMatch('Incline Bench', library)).toBe('incline');
  });

  it('suggests nothing when no exercise is close', () => {
    expect(suggestExerciseMatch('Hip Thrust', library)).toBeNull();
  });
});

describe('buildImportedRoutines', () => {
  it('builds routines from the confirmed exercise of each imported name', () => {
    const { routines } = parseRoutineImport('# A\nsmith machine squat | 2 | 10 | 150');
    const exerciseIds = new Map([[importKey('Smith Machine Squat'), 'sq']]);
    expect(buildImportedRoutines(routines, exerciseIds)).toEqual([
      {
        name: 'A',
        notes: null,
        exercises: [{ exerciseId: 'sq', restSeconds: 150, sets: [{ weightKg: null, reps: 10 }, { weightKg: null, reps: 10 }] }],
      },
    ]);
  });
});
