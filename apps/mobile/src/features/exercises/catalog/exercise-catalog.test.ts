import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { EQUIPMENT, MUSCLE_GROUPS } from '../../../db/schema';
import { EXERCISE_CATALOG } from './exercise-catalog';

const assetsDir = join(__dirname, '../../../../assets/exercises');

describe('generated exercise catalog', () => {
  it('has unique ids, slugs and dataset ids', () => {
    for (const key of ['id', 'slug', 'datasetId'] as const) {
      expect(new Set(EXERCISE_CATALOG.map((entry) => entry[key])).size).toBe(EXERCISE_CATALOG.length);
    }
  });

  it('uses only the fixed vocabularies', () => {
    for (const entry of EXERCISE_CATALOG) {
      expect(EQUIPMENT).toContain(entry.equipment);
      expect(MUSCLE_GROUPS).toContain(entry.muscleGroup);
    }
  });

  it('every catalog entry has an image file', () => {
    const missing = EXERCISE_CATALOG.filter((entry) => !existsSync(join(assetsDir, `${entry.slug}.webp`)));
    expect(missing.map((entry) => entry.slug)).toEqual([]);
  });
});
