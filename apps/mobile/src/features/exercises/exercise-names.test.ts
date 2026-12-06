import { describe, expect, it } from 'vitest';
import { exerciseSearchNames, localizedExerciseName } from './exercise-names';

describe('localizedExerciseName', () => {
  it('shows the Spanish name of catalog exercises when Spanish is chosen', () => {
    expect(localizedExerciseName('Barbell Bench Press - Medium Grip', 'es')).toBe('Press de banca plano con barra');
  });

  it('keeps the original name in English and for custom exercises', () => {
    expect(localizedExerciseName('Barbell Bench Press - Medium Grip', 'en')).toBe('Barbell Bench Press - Medium Grip');
    expect(localizedExerciseName('My Cable Thing', 'es')).toBe('My Cable Thing');
  });
});

describe('exerciseSearchNames', () => {
  it('searches both languages and aliases when bilingual search is on', () => {
    expect(exerciseSearchNames('Barbell Bench Press - Medium Grip', { exerciseLanguage: 'en', bilingualSearch: true })).toEqual([
      'Barbell Bench Press - Medium Grip',
      'Press de banca plano con barra',
      'press de banca',
      'banco plano',
      'pecho plano',
    ]);
  });

  it('searches only the shown language when bilingual search is off', () => {
    expect(exerciseSearchNames('Barbell Bench Press - Medium Grip', { exerciseLanguage: 'en', bilingualSearch: false })).toEqual([
      'Barbell Bench Press - Medium Grip',
    ]);
    expect(exerciseSearchNames('Barbell Bench Press - Medium Grip', { exerciseLanguage: 'es', bilingualSearch: false })).toEqual([
      'Press de banca plano con barra',
      'press de banca',
      'banco plano',
      'pecho plano',
    ]);
  });

  it('translates exercises kept under their legacy names', () => {
    expect(localizedExerciseName('Bench Press', 'es')).toBe('Press de banca plano con barra');
    expect(exerciseSearchNames('Bench Press', { exerciseLanguage: 'en', bilingualSearch: true })).toContain('banco plano');
  });
});
