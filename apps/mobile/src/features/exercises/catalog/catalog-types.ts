import type { Equipment, MuscleGroup } from '../../../db/schema';

export interface CatalogExercise {
  id: string;
  datasetId: string;
  slug: string;
  name: string;
  equipment: Equipment;
  muscleGroup: MuscleGroup;
}
