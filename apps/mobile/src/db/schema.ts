import type { SetType } from '@workout/domain';
import { integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const EQUIPMENT = ['barbell', 'dumbbell', 'machine', 'cable', 'bodyweight', 'other'] as const;
export type Equipment = (typeof EQUIPMENT)[number];

export const MUSCLE_GROUPS = [
  'chest',
  'back',
  'shoulders',
  'biceps',
  'triceps',
  'forearms',
  'quads',
  'hamstrings',
  'glutes',
  'calves',
  'core',
  'other',
] as const;
export type MuscleGroup = (typeof MUSCLE_GROUPS)[number];

const timestamps = {
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
  deletedAt: integer('deleted_at'),
};

export const exercises = sqliteTable('exercises', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  equipment: text('equipment', { enum: EQUIPMENT }).notNull(),
  muscleGroup: text('muscle_group', { enum: MUSCLE_GROUPS }).notNull(),
  imageKey: text('image_key'),
  isCustom: integer('is_custom', { mode: 'boolean' }).notNull(),
  ...timestamps,
});

export const routines = sqliteTable('routines', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  notes: text('notes'),
  position: integer('position').notNull(),
  ...timestamps,
});

export const routineExercises = sqliteTable('routine_exercises', {
  id: text('id').primaryKey(),
  routineId: text('routine_id').notNull().references(() => routines.id),
  exerciseId: text('exercise_id').notNull().references(() => exercises.id),
  position: integer('position').notNull(),
  targetSets: integer('target_sets').notNull(),
  restSeconds: integer('rest_seconds'),
  ...timestamps,
});

export const routineSets = sqliteTable('routine_sets', {
  id: text('id').primaryKey(),
  routineExerciseId: text('routine_exercise_id').notNull().references(() => routineExercises.id),
  position: integer('position').notNull(),
  weightKg: real('weight_kg'),
  reps: integer('reps'),
  ...timestamps,
});

export const workouts = sqliteTable('workouts', {
  id: text('id').primaryKey(),
  routineId: text('routine_id').references(() => routines.id),
  name: text('name').notNull(),
  startedAt: integer('started_at').notNull(),
  finishedAt: integer('finished_at'),
  notes: text('notes'),
  ...timestamps,
});

export const workoutExercises = sqliteTable('workout_exercises', {
  id: text('id').primaryKey(),
  workoutId: text('workout_id').notNull().references(() => workouts.id),
  exerciseId: text('exercise_id').notNull().references(() => exercises.id),
  position: integer('position').notNull(),
  restSeconds: integer('rest_seconds'),
  ...timestamps,
});

export const sets = sqliteTable('sets', {
  id: text('id').primaryKey(),
  workoutExerciseId: text('workout_exercise_id').notNull().references(() => workoutExercises.id),
  position: integer('position').notNull(),
  weightKg: real('weight_kg'),
  reps: integer('reps'),
  type: text('type').$type<SetType>().notNull(),
  completedAt: integer('completed_at'),
  ...timestamps,
});

export const settings = sqliteTable('settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
});
