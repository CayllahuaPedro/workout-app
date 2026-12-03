import Ionicons from '@expo/vector-icons/Ionicons';
import type { PreviousSet } from '@workout/domain';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { AppText } from '../../../ui/app-text';
import { Card } from '../../../ui/card';
import { fadeOut, layoutSpring } from '../../../ui/motion/presets';
import { useEntrance } from '../../../ui/motion/use-entrance';
import { colors, fonts, radii, spacing } from '../../../ui/theme';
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
  const entrance = useEntrance(true);

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <AppText variant="title" style={styles.title} numberOfLines={1}>
          {exercise.exerciseName}
        </AppText>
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
        <Animated.View key={set.id} entering={entrance(index)} exiting={fadeOut} layout={layoutSpring}>
          <SetRowView
            label={labels[index] ?? ''}
            set={set}
            previous={previous[index]}
            onChange={(patch) => onUpdateSet(set.id, patch)}
            onToggle={(draft) => onToggleSet(set, draft, previous[index])}
            onRemove={() => onRemoveSet(set.id)}
          />
        </Animated.View>
      ))}
      <Animated.View layout={layoutSpring}>
        <Pressable onPress={onAddSet} style={styles.addSet} accessibilityRole="button">
          <Text style={styles.addSetText}>+ Add set</Text>
        </Pressable>
      </Animated.View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.xs },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.xs, marginBottom: spacing.xs },
  title: { flex: 1 },
  column: { color: colors.textMuted, fontFamily: fonts.displaySemi, fontSize: 11, letterSpacing: 1.2, textAlign: 'center' },
  addSet: { paddingVertical: spacing.sm, alignItems: 'center', borderWidth: 1, borderStyle: 'dashed', borderColor: colors.border, borderRadius: radii.md, marginTop: spacing.xs },
  addSetText: { color: colors.accent, fontFamily: fonts.display, fontSize: 14, letterSpacing: 1, textTransform: 'uppercase' },
});
