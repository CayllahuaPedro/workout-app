import { createHash } from 'node:crypto';
import type { CatalogExercise } from '../../src/features/exercises/catalog/catalog-types';
import { mapDatasetEquipment, mapDatasetMuscle } from '../../src/features/exercises/vocabulary';

export interface DatasetExercise {
  id: string;
  name: string;
  equipment: string | null;
  primaryMuscles: string[];
  category: string;
  images: string[];
}

const CATALOG_NAMESPACE = '6f1c2a1e-9b0e-4d6b-8a39-0d6a0c8f4e21';
const INCLUDED_CATEGORIES = new Set(['strength', 'powerlifting']);

export function catalogId(datasetId: string): string {
  const namespace = Buffer.from(CATALOG_NAMESPACE.replaceAll('-', ''), 'hex');
  const hash = createHash('sha1').update(namespace).update(datasetId, 'utf8').digest();
  hash[6] = (hash[6]! & 0x0f) | 0x50;
  hash[8] = (hash[8]! & 0x3f) | 0x80;
  const hex = hash.subarray(0, 16).toString('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function toSlug(datasetId: string): string {
  return datasetId
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function selectCatalog(dataset: readonly DatasetExercise[]): CatalogExercise[] {
  const catalog: CatalogExercise[] = [];
  for (const entry of dataset) {
    if (!INCLUDED_CATEGORIES.has(entry.category) || entry.images.length === 0) continue;
    const equipment = mapDatasetEquipment(entry.equipment);
    const primary = entry.primaryMuscles[0];
    const muscleGroup = primary === undefined ? null : mapDatasetMuscle(primary);
    if (!equipment || !muscleGroup) continue;
    catalog.push({
      id: catalogId(entry.id),
      datasetId: entry.id,
      slug: toSlug(entry.id),
      name: entry.name.trim(),
      equipment,
      muscleGroup,
    });
  }
  return catalog.sort((a, b) => a.name.localeCompare(b.name, 'en'));
}
