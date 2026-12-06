import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet } from 'react-native';
import ReorderableList, { reorderItems, useIsActive, useReorderableDrag, type ReorderableListReorderEvent } from 'react-native-reorderable-list';
import { scheduleOnRN } from 'react-native-worklets';
import { haptics } from '../../../ui/haptics';
import { AppText } from '../../../ui/app-text';
import { colors, radii, spacing } from '../../../ui/theme';
import type { WorkoutExerciseDetail } from '../workout-repository';

interface ExerciseReorderListProps {
  exercises: WorkoutExerciseDetail[];
  onReorder(orderedIds: string[]): void;
}

export function ExerciseReorderList({ exercises, onReorder }: ExerciseReorderListProps) {
  function reorder({ from, to }: ReorderableListReorderEvent) {
    onReorder(reorderItems(exercises, from, to).map((exercise) => exercise.id));
  }

  return (
    <ReorderableList
      data={exercises}
      keyExtractor={(exercise) => exercise.id}
      renderItem={({ item }) => <ReorderRow name={item.exerciseName} />}
      onReorder={reorder}
      onDragStart={() => {
        'worklet';
        scheduleOnRN(haptics.light);
      }}
      contentContainerStyle={styles.content}
    />
  );
}

function ReorderRow({ name }: { name: string }) {
  const drag = useReorderableDrag();
  const active = useIsActive();
  return (
    <Pressable onLongPress={drag} delayLongPress={150} style={[styles.row, active && styles.active]} accessibilityHint="Drag to reorder">
      <AppText variant="title" style={styles.name} numberOfLines={1}>
        {name}
      </AppText>
      <Ionicons name="reorder-two" size={22} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surface, borderRadius: radii.lg, padding: spacing.lg },
  active: { backgroundColor: colors.surfaceAlt },
  name: { flex: 1, color: colors.accent },
});
