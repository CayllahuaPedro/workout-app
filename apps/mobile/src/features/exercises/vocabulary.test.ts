import { describe, expect, it } from 'vitest';
import { formatEquipment, formatMuscleGroup, mapDatasetEquipment, mapDatasetMuscle, normalizeMuscleGroup } from './vocabulary';

describe('vocabulary', () => {
  it.each([
    ['body only', 'bodyweight'],
    ['e-z curl bar', 'barbell'],
    ['kettlebells', 'other'],
    ['bands', 'other'],
    ['medicine ball', 'other'],
    ['exercise ball', 'other'],
    ['other', 'other'],
    ['cable', 'cable'],
    ['barbell', 'barbell'],
    ['dumbbell', 'dumbbell'],
    ['machine', 'machine'],
    ['foam roll', null],
    [null, null],
  ])('maps dataset equipment %s', (input, expected) => {
    expect(mapDatasetEquipment(input)).toBe(expected);
  });

  it.each([
    ['lats', 'back'],
    ['middle back', 'back'],
    ['lower back', 'back'],
    ['traps', 'back'],
    ['quadriceps', 'quads'],
    ['abdominals', 'core'],
    ['abductors', 'glutes'],
    ['adductors', 'glutes'],
    ['chest', 'chest'],
    ['hamstrings', 'hamstrings'],
    ['forearms', 'forearms'],
    ['neck', null],
  ])('maps dataset muscle %s', (input, expected) => {
    expect(mapDatasetMuscle(input)).toBe(expected);
  });

  it('normalizes free-text muscle groups', () => {
    expect(normalizeMuscleGroup('Chest')).toBe('chest');
    expect(normalizeMuscleGroup('  ABS ')).toBe('core');
    expect(normalizeMuscleGroup('Legs')).toBe('quads');
    expect(normalizeMuscleGroup('Glutes')).toBe('glutes');
    expect(normalizeMuscleGroup('Lats')).toBe('back');
    expect(normalizeMuscleGroup('')).toBe('other');
    expect(normalizeMuscleGroup('Neck')).toBe('other');
  });

  it('formats for display', () => {
    expect(formatMuscleGroup('hamstrings')).toBe('Hamstrings');
    expect(formatEquipment('bodyweight')).toBe('Bodyweight');
  });
});
