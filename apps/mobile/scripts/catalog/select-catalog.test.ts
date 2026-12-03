import { describe, expect, it } from 'vitest';
import sample from './fixtures/dataset-sample.json';
import { catalogId, selectCatalog, type DatasetExercise } from './select-catalog';

const dataset = sample as DatasetExercise[];

describe('selectCatalog', () => {
  it('keeps only strength or powerlifting entries with image and mapped vocab', () => {
    expect(selectCatalog(dataset).map((entry) => entry.datasetId)).toEqual([
      'Barbell_Bench_Press_-_Medium_Grip',
      'Barbell_Glute_Bridge',
      'Bodyweight_Flyes',
      'Pullups',
    ]);
  });

  it('maps vocabularies and derives slug from the dataset id', () => {
    const catalog = selectCatalog(dataset);
    expect(catalog.find((entry) => entry.datasetId === 'Pullups')).toMatchObject({
      name: 'Pullups',
      equipment: 'bodyweight',
      muscleGroup: 'back',
      slug: 'pullups',
      id: catalogId('Pullups'),
    });
    expect(catalog.find((entry) => entry.datasetId === 'Bodyweight_Flyes')?.equipment).toBe('barbell');
    expect(catalog.find((entry) => entry.datasetId === 'Barbell_Bench_Press_-_Medium_Grip')?.slug).toBe(
      'barbell-bench-press-medium-grip',
    );
  });

  it('derives stable UUIDv5 ids', () => {
    expect(catalogId('Pullups')).toBe(catalogId('Pullups'));
    expect(catalogId('Pullups')).not.toBe(catalogId('Barbell_Glute_Bridge'));
    expect(catalogId('Pullups')).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });
});
