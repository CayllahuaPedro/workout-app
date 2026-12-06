import { describe, expect, it } from 'vitest';
import type { Exercise } from './exercise-repository';
import { filterExercises, toggleValue } from './exercise-filter';

function exercise(id: string, name: string, equipment: Exercise['equipment'], muscleGroup: Exercise['muscleGroup']): Exercise {
  return { id, name, equipment, muscleGroup, imageKey: null, isCustom: false, createdAt: 0, updatedAt: 0, deletedAt: null };
}

const LIBRARY = [
  exercise('1', 'Barbell Curl', 'barbell', 'biceps'),
  exercise('2', 'Dumbbell Curl', 'dumbbell', 'biceps'),
  exercise('3', 'Reverse Barbell Curl', 'barbell', 'forearms'),
  exercise('4', 'Bench Press', 'barbell', 'chest'),
];

describe('filterExercises', () => {
  it('combines search, equipment and muscle group', () => {
    expect(filterExercises(LIBRARY, { search: '  CURL ', equipment: 'barbell', muscleGroup: 'biceps' }).map((e) => e.id)).toEqual(['1']);
  });

  it('keeps input order without filters', () => {
    expect(filterExercises(LIBRARY, {}).map((e) => e.id)).toEqual(['1', '2', '3', '4']);
  });

  it('excludes given ids', () => {
    expect(filterExercises(LIBRARY, { muscleGroup: 'biceps', excludeIds: ['1'] }).map((e) => e.id)).toEqual(['2']);
  });

  it('returns empty when nothing matches', () => {
    expect(filterExercises(LIBRARY, { search: 'squat', muscleGroup: 'chest' })).toEqual([]);
  });

  it('finds exercises despite typos and missing spaces', () => {
    expect(filterExercises(LIBRARY, { search: 'benchpres' }).map((e) => e.id)).toEqual(['4']);
    expect(filterExercises(LIBRARY, { search: 'dumbell curl' }).map((e) => e.id)).toEqual(['2']);
  });

  it('puts the closest matches first', () => {
    expect(filterExercises(LIBRARY, { search: 'barbell curl' }).map((e) => e.id)).toEqual(['1', '3']);
  });

  it('searches extra names such as translations and aliases', () => {
    const names = (item: Exercise) => (item.id === '4' ? [item.name, 'Press de banca plano', 'banco plano'] : [item.name]);
    expect(filterExercises(LIBRARY, { search: 'banco plano' }, names).map((e) => e.id)).toEqual(['4']);
  });

  it('keeps exercises matching any selected muscle and any selected equipment', () => {
    expect(filterExercises(LIBRARY, { muscleGroups: ['biceps', 'chest'], equipments: ['barbell'] }).map((e) => e.id)).toEqual(['1', '4']);
  });

  it('treats empty selections as no filter', () => {
    expect(filterExercises(LIBRARY, { muscleGroups: [], equipments: [] })).toHaveLength(4);
  });
});

describe('toggleValue', () => {
  it('adds a missing value and removes a present one', () => {
    expect(toggleValue(['chest'], 'back')).toEqual(['chest', 'back']);
    expect(toggleValue(['chest', 'back'], 'chest')).toEqual(['back']);
  });
});
