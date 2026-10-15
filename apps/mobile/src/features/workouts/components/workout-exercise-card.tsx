import Ionicons from '@expo/vector-icons/Ionicons';
import type { PreviousSet } from '@workout/domain';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../../../ui/theme';
import { setLabels, type SetDraft } from '../set-input';
import type { SetPatch, SetRow, WorkoutExerciseDetail } from '../workout-repository';
import { columnStyles, SetRowView } from './set-row-view';

interface WorkoutExerciseCardProps {
  exercise: WorkoutExerciseDetail;
  previous: PreviousSet[];
  onUpdateSet(setId: string, patch: SetPatch): void;
  onToggleSet(set: SetRow, draft: SetDraft, previous: PreviousSet | undefined): void;
  onAddSet(): void;
  onRemoveSet(setId: string): void;
  onRemove(): void;
}

export function WorkoutExerciseCard({ exercise, previous, onUpdateSet, onToggleSet, onAddSet, onRemoveSet, onRemove }: WorkoutExerciseCardProps) {
  const labels = setLabels(exercise.sets);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>{exercise.exerciseName}</Text>
        <Pressable accessibilityLabel={`Remove ${exercise.exerciseName}`} onPress={onRemove} hitSlop={8}>
          <Ionicons name="trash-outline" size={20} color={colors.textMuted} />
        </Pressable>
      </View>
      <View style={columnStyles.row}>
        <Text style={[columnStyles.set, styles.column]}>SET</Text>
        <Text style={[columnStyles.previous, styles.column]}>PREVIOUS</Text>
        <Text style={[columnStyles.input, styles.column]}>KG</Text>
        <Text style={[columnStyles.input, styles.column]}>REPS</Text>
        <View style={columnStyles.check} />
      </View>
      {exercise.sets.map((set, index) => (
        <SetRowView
          key={set.id}
          label={labels[index] ?? ''}
          set={set}
          previous={previous[index]}
          onChange={(patch) => onUpdateSet(set.id, patch)}
          onToggle={(draft) => onToggleSet(set, draft, previous[index])}
          onRemove={() => onRemoveSet(set.id)}
        />
      ))}
      <Pressable onPress={onAddSet} style={styles.addSet} accessibilityRole="button">
        <Text style={styles.addSetText}>+ Add set</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: 12, padding: spacing.md, gap: spacing.xs },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.xs, marginBottom: spacing.xs },
  title: { color: colors.primary, fontSize: 17, fontWeight: '700' },
  column: { color: colors.textMuted, fontSize: 11, fontWeight: '700', textAlign: 'center' },
  addSet: { paddingVertical: spacing.sm, alignItems: 'center', backgroundColor: colors.surfaceAlt, borderRadius: 8, marginTop: spacing.xs },
  addSetText: { color: colors.text, fontWeight: '600' },
});
