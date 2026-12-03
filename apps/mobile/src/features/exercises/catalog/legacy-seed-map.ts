import type { MuscleGroup } from '../../../db/schema';

export interface LegacySeedMapping {
  legacyId: string;
  name: string;
  datasetId: string | null;
  muscleGroup: MuscleGroup;
}

export const LEGACY_SEED_MAP: readonly LegacySeedMapping[] = [
  { legacyId: '72c42c0c-5660-4009-907c-d0521afce258', name: 'Bench Press', datasetId: 'Barbell_Bench_Press_-_Medium_Grip', muscleGroup: 'chest' },
  { legacyId: '478dd66b-13a0-459a-9055-b9e8b395332d', name: 'Incline Bench Press', datasetId: 'Barbell_Incline_Bench_Press_-_Medium_Grip', muscleGroup: 'chest' },
  { legacyId: '934d862d-c2b3-437b-8683-307c148b82a5', name: 'Dumbbell Bench Press', datasetId: 'Dumbbell_Bench_Press', muscleGroup: 'chest' },
  { legacyId: 'd909fc3c-46fa-41d9-b595-36be7a7ed4b9', name: 'Incline Dumbbell Press', datasetId: 'Incline_Dumbbell_Press', muscleGroup: 'chest' },
  { legacyId: '40ab44ce-9eed-45fd-8876-fa5f51c78572', name: 'Dumbbell Fly', datasetId: 'Dumbbell_Flyes', muscleGroup: 'chest' },
  { legacyId: 'fe0a2ec3-54b9-416d-a44b-f60373415d87', name: 'Cable Crossover', datasetId: 'Cable_Crossover', muscleGroup: 'chest' },
  { legacyId: 'fb6ea9e5-42d4-4065-bdae-f1a39642a5ce', name: 'Push-up', datasetId: 'Pushups', muscleGroup: 'chest' },
  { legacyId: '9e926f85-4177-483a-b2a7-3fb1fdd1aaf4', name: 'Dip', datasetId: 'Dips_-_Chest_Version', muscleGroup: 'chest' },
  { legacyId: 'df666360-c8b3-4d4f-82e4-52b119781c18', name: 'Overhead Press', datasetId: 'Standing_Military_Press', muscleGroup: 'shoulders' },
  { legacyId: '5604f6d5-0e81-4859-93a4-eb7a1748387c', name: 'Dumbbell Shoulder Press', datasetId: 'Dumbbell_Shoulder_Press', muscleGroup: 'shoulders' },
  { legacyId: '9249273d-f1cd-41d9-b67c-2e0df2e721d9', name: 'Lateral Raise', datasetId: 'Side_Lateral_Raise', muscleGroup: 'shoulders' },
  { legacyId: '93dec87d-9fae-4acf-94d5-4bf8bc5399e6', name: 'Face Pull', datasetId: 'Face_Pull', muscleGroup: 'shoulders' },
  { legacyId: 'e64490d6-9d99-4f17-afbb-d34624f7d165', name: 'Rear Delt Fly', datasetId: 'Seated_Bent-Over_Rear_Delt_Raise', muscleGroup: 'shoulders' },
  { legacyId: '56d44086-4c4f-4fba-be10-386f80b98a69', name: 'Deadlift', datasetId: 'Barbell_Deadlift', muscleGroup: 'back' },
  { legacyId: '6acd297d-2132-4baf-9c71-911de412b871', name: 'Barbell Row', datasetId: 'Bent_Over_Barbell_Row', muscleGroup: 'back' },
  { legacyId: '24a9c1b9-7074-4f4f-b081-7ee3c50f80b4', name: 'Dumbbell Row', datasetId: 'One-Arm_Dumbbell_Row', muscleGroup: 'back' },
  { legacyId: '36fb50d9-6beb-4b98-868e-7850d5a741d2', name: 'Pull-up', datasetId: 'Pullups', muscleGroup: 'back' },
  { legacyId: '49a76154-3781-42db-95f0-f0b104a95317', name: 'Chin-up', datasetId: 'Chin-Up', muscleGroup: 'back' },
  { legacyId: '981ab267-5fc9-4f31-a2a6-617051c9f1fe', name: 'Lat Pulldown', datasetId: 'Wide-Grip_Lat_Pulldown', muscleGroup: 'back' },
  { legacyId: 'b01c6e05-1a86-4b52-ab1a-51bcca26802e', name: 'Seated Cable Row', datasetId: 'Seated_Cable_Rows', muscleGroup: 'back' },
  { legacyId: '48fc6543-bb88-4fa9-a5d5-ef4b3f22e8d7', name: 'Squat', datasetId: 'Barbell_Squat', muscleGroup: 'quads' },
  { legacyId: '6785974e-be83-4bd2-b3f1-10674acb9d39', name: 'Front Squat', datasetId: 'Front_Barbell_Squat', muscleGroup: 'quads' },
  { legacyId: '423fd87f-6132-4dd8-abc6-9ae5efdb1209', name: 'Romanian Deadlift', datasetId: 'Romanian_Deadlift', muscleGroup: 'quads' },
  { legacyId: 'a31304c7-7299-4cad-be10-5a3d4b8b771d', name: 'Leg Press', datasetId: 'Leg_Press', muscleGroup: 'quads' },
  { legacyId: '2e57e1e8-61e6-403b-ba52-25d3d7922990', name: 'Leg Extension', datasetId: 'Leg_Extensions', muscleGroup: 'quads' },
  { legacyId: 'c4dcc717-b9af-4040-8ab2-b6c0cf91af97', name: 'Lying Leg Curl', datasetId: 'Lying_Leg_Curls', muscleGroup: 'quads' },
  { legacyId: 'b9ba69fc-1494-4684-befc-25f3853f37cb', name: 'Bulgarian Split Squat', datasetId: null, muscleGroup: 'quads' },
  { legacyId: '82f6af83-e879-4e57-9bd5-feda295774b5', name: 'Walking Lunge', datasetId: 'Dumbbell_Lunges', muscleGroup: 'quads' },
  { legacyId: '8dbb986e-b386-4880-8d19-b82106413f68', name: 'Hip Thrust', datasetId: 'Barbell_Hip_Thrust', muscleGroup: 'glutes' },
  { legacyId: 'd13bcc6c-c260-417c-8003-c057c59d7537', name: 'Standing Calf Raise', datasetId: 'Standing_Calf_Raises', muscleGroup: 'calves' },
  { legacyId: '6ba5908e-787e-4fc2-8ab2-567536c8f08b', name: 'Barbell Curl', datasetId: 'Barbell_Curl', muscleGroup: 'biceps' },
  { legacyId: '27f75470-8440-447f-80a4-2b22088bf292', name: 'Dumbbell Curl', datasetId: 'Dumbbell_Bicep_Curl', muscleGroup: 'biceps' },
  { legacyId: '17901ef4-370c-4ca1-8211-6cd245113318', name: 'Hammer Curl', datasetId: 'Hammer_Curls', muscleGroup: 'biceps' },
  { legacyId: '4dc06f78-70e9-4706-922b-ab9e5a1ca5b0', name: 'Preacher Curl', datasetId: 'Preacher_Curl', muscleGroup: 'biceps' },
  { legacyId: '15f7de2c-f725-450b-8ee2-be108c8e51df', name: 'Triceps Pushdown', datasetId: 'Triceps_Pushdown', muscleGroup: 'triceps' },
  { legacyId: 'ca94bb8e-1180-47fb-8511-76834100f82e', name: 'Skull Crusher', datasetId: 'EZ-Bar_Skullcrusher', muscleGroup: 'triceps' },
  { legacyId: 'fd333672-0fe1-4c88-b03d-50f37275ea8e', name: 'Overhead Triceps Extension', datasetId: 'Standing_Dumbbell_Triceps_Extension', muscleGroup: 'triceps' },
  { legacyId: '8caddf82-1f58-4a26-a89b-c9ed61f6a56e', name: 'Close-Grip Bench Press', datasetId: 'Close-Grip_Barbell_Bench_Press', muscleGroup: 'triceps' },
  { legacyId: 'c1343536-910e-4fa7-af1a-ea7c0c254f96', name: 'Hanging Leg Raise', datasetId: 'Hanging_Leg_Raise', muscleGroup: 'core' },
  { legacyId: '2f550421-a464-46df-9d47-5797509bb9df', name: 'Cable Crunch', datasetId: 'Cable_Crunch', muscleGroup: 'core' },
];
