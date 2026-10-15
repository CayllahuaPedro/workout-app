export function needsRemovalConfirmation(exercise: { sets: readonly { completedAt: number | null }[] }): boolean {
  return exercise.sets.some((set) => set.completedAt !== null);
}
