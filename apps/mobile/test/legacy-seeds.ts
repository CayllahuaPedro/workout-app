import type { Equipment } from '../src/db/schema';

export interface LegacySeed {
  id: string;
  name: string;
  equipment: Equipment;
  muscleGroup: string;
}

export const LEGACY_SEEDS: readonly LegacySeed[] = [
  { id: '72c42c0c-5660-4009-907c-d0521afce258', name: 'Bench Press', equipment: 'barbell', muscleGroup: 'Chest' },
  { id: '478dd66b-13a0-459a-9055-b9e8b395332d', name: 'Incline Bench Press', equipment: 'barbell', muscleGroup: 'Chest' },
  { id: '934d862d-c2b3-437b-8683-307c148b82a5', name: 'Dumbbell Bench Press', equipment: 'dumbbell', muscleGroup: 'Chest' },
  { id: 'd909fc3c-46fa-41d9-b595-36be7a7ed4b9', name: 'Incline Dumbbell Press', equipment: 'dumbbell', muscleGroup: 'Chest' },
  { id: '40ab44ce-9eed-45fd-8876-fa5f51c78572', name: 'Dumbbell Fly', equipment: 'dumbbell', muscleGroup: 'Chest' },
  { id: 'fe0a2ec3-54b9-416d-a44b-f60373415d87', name: 'Cable Crossover', equipment: 'cable', muscleGroup: 'Chest' },
  { id: 'fb6ea9e5-42d4-4065-bdae-f1a39642a5ce', name: 'Push-up', equipment: 'bodyweight', muscleGroup: 'Chest' },
  { id: '9e926f85-4177-483a-b2a7-3fb1fdd1aaf4', name: 'Dip', equipment: 'bodyweight', muscleGroup: 'Chest' },
  { id: 'df666360-c8b3-4d4f-82e4-52b119781c18', name: 'Overhead Press', equipment: 'barbell', muscleGroup: 'Shoulders' },
  { id: '5604f6d5-0e81-4859-93a4-eb7a1748387c', name: 'Dumbbell Shoulder Press', equipment: 'dumbbell', muscleGroup: 'Shoulders' },
  { id: '9249273d-f1cd-41d9-b67c-2e0df2e721d9', name: 'Lateral Raise', equipment: 'dumbbell', muscleGroup: 'Shoulders' },
  { id: '93dec87d-9fae-4acf-94d5-4bf8bc5399e6', name: 'Face Pull', equipment: 'cable', muscleGroup: 'Shoulders' },
  { id: 'e64490d6-9d99-4f17-afbb-d34624f7d165', name: 'Rear Delt Fly', equipment: 'dumbbell', muscleGroup: 'Shoulders' },
  { id: '56d44086-4c4f-4fba-be10-386f80b98a69', name: 'Deadlift', equipment: 'barbell', muscleGroup: 'Back' },
  { id: '6acd297d-2132-4baf-9c71-911de412b871', name: 'Barbell Row', equipment: 'barbell', muscleGroup: 'Back' },
  { id: '24a9c1b9-7074-4f4f-b081-7ee3c50f80b4', name: 'Dumbbell Row', equipment: 'dumbbell', muscleGroup: 'Back' },
  { id: '36fb50d9-6beb-4b98-868e-7850d5a741d2', name: 'Pull-up', equipment: 'bodyweight', muscleGroup: 'Back' },
  { id: '49a76154-3781-42db-95f0-f0b104a95317', name: 'Chin-up', equipment: 'bodyweight', muscleGroup: 'Back' },
  { id: '981ab267-5fc9-4f31-a2a6-617051c9f1fe', name: 'Lat Pulldown', equipment: 'cable', muscleGroup: 'Back' },
  { id: 'b01c6e05-1a86-4b52-ab1a-51bcca26802e', name: 'Seated Cable Row', equipment: 'cable', muscleGroup: 'Back' },
  { id: '48fc6543-bb88-4fa9-a5d5-ef4b3f22e8d7', name: 'Squat', equipment: 'barbell', muscleGroup: 'Legs' },
  { id: '6785974e-be83-4bd2-b3f1-10674acb9d39', name: 'Front Squat', equipment: 'barbell', muscleGroup: 'Legs' },
  { id: '423fd87f-6132-4dd8-abc6-9ae5efdb1209', name: 'Romanian Deadlift', equipment: 'barbell', muscleGroup: 'Legs' },
  { id: 'a31304c7-7299-4cad-be10-5a3d4b8b771d', name: 'Leg Press', equipment: 'machine', muscleGroup: 'Legs' },
  { id: '2e57e1e8-61e6-403b-ba52-25d3d7922990', name: 'Leg Extension', equipment: 'machine', muscleGroup: 'Legs' },
  { id: 'c4dcc717-b9af-4040-8ab2-b6c0cf91af97', name: 'Lying Leg Curl', equipment: 'machine', muscleGroup: 'Legs' },
  { id: 'b9ba69fc-1494-4684-befc-25f3853f37cb', name: 'Bulgarian Split Squat', equipment: 'dumbbell', muscleGroup: 'Legs' },
  { id: '82f6af83-e879-4e57-9bd5-feda295774b5', name: 'Walking Lunge', equipment: 'dumbbell', muscleGroup: 'Legs' },
  { id: '8dbb986e-b386-4880-8d19-b82106413f68', name: 'Hip Thrust', equipment: 'barbell', muscleGroup: 'Glutes' },
  { id: 'd13bcc6c-c260-417c-8003-c057c59d7537', name: 'Standing Calf Raise', equipment: 'machine', muscleGroup: 'Calves' },
  { id: '6ba5908e-787e-4fc2-8ab2-567536c8f08b', name: 'Barbell Curl', equipment: 'barbell', muscleGroup: 'Biceps' },
  { id: '27f75470-8440-447f-80a4-2b22088bf292', name: 'Dumbbell Curl', equipment: 'dumbbell', muscleGroup: 'Biceps' },
  { id: '17901ef4-370c-4ca1-8211-6cd245113318', name: 'Hammer Curl', equipment: 'dumbbell', muscleGroup: 'Biceps' },
  { id: '4dc06f78-70e9-4706-922b-ab9e5a1ca5b0', name: 'Preacher Curl', equipment: 'barbell', muscleGroup: 'Biceps' },
  { id: '15f7de2c-f725-450b-8ee2-be108c8e51df', name: 'Triceps Pushdown', equipment: 'cable', muscleGroup: 'Triceps' },
  { id: 'ca94bb8e-1180-47fb-8511-76834100f82e', name: 'Skull Crusher', equipment: 'barbell', muscleGroup: 'Triceps' },
  { id: 'fd333672-0fe1-4c88-b03d-50f37275ea8e', name: 'Overhead Triceps Extension', equipment: 'dumbbell', muscleGroup: 'Triceps' },
  { id: '8caddf82-1f58-4a26-a89b-c9ed61f6a56e', name: 'Close-Grip Bench Press', equipment: 'barbell', muscleGroup: 'Triceps' },
  { id: 'c1343536-910e-4fa7-af1a-ea7c0c254f96', name: 'Hanging Leg Raise', equipment: 'bodyweight', muscleGroup: 'Core' },
  { id: '2f550421-a464-46df-9d47-5797509bb9df', name: 'Cable Crunch', equipment: 'cable', muscleGroup: 'Core' },
];
