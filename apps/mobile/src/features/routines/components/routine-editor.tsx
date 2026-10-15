import Ionicons from '@expo/vector-icons/Ionicons';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../../../ui/button';
import { formatClock } from '../../../ui/format';
import { Stepper } from '../../../ui/stepper';
import { TextField } from '../../../ui/text-field';
import { colors, spacing } from '../../../ui/theme';
import { ExercisePickerModal } from '../../exercises/components/exercise-picker-modal';
import type { Exercise } from '../../exercises/exercise-repository';
import { MAX_REST_SECONDS, MIN_REST_SECONDS } from '../../settings/settings-repository';
import type { RoutineDetail, RoutineExerciseInput } from '../routine-repository';

export interface RoutineDraft {
  name: string;
  notes: string | null;
  exercises: RoutineExerciseInput[];
}

interface RoutineEditorProps {
  initial?: RoutineDetail;
  exercises: Exercise[];
  defaultRestSeconds: number;
  onSave(draft: RoutineDraft): void;
  onDelete?: () => void;
}

export function RoutineEditor({ initial, exercises, defaultRestSeconds, onSave, onDelete }: RoutineEditorProps) {
  const [name, setName] = useState(initial?.name ?? '');
  const [items, setItems] = useState<RoutineExerciseInput[]>(
    initial?.exercises.map(({ exerciseId, targetSets, restSeconds }) => ({ exerciseId, targetSets, restSeconds })) ?? [],
  );
  const [pickerOpen, setPickerOpen] = useState(false);
  const insets = useSafeAreaInsets();
  const namesById = useMemo(() => new Map(exercises.map((exercise) => [exercise.id, exercise.name])), [exercises]);

  function update(index: number, patch: Partial<RoutineExerciseInput>) {
    setItems((current) => current.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  function move(index: number, delta: number) {
    setItems((current) => {
      const target = index + delta;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target]!, next[index]!];
      return next;
    });
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <TextField placeholder="Routine name" value={name} onChangeText={setName} />
        {items.map((item, index) => (
          <View key={item.exerciseId} style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.exerciseName}>{namesById.get(item.exerciseId) ?? 'Unknown exercise'}</Text>
              <Pressable accessibilityLabel="Move up" onPress={() => move(index, -1)} hitSlop={8}>
                <Ionicons name="chevron-up" size={20} color={colors.textMuted} />
              </Pressable>
              <Pressable accessibilityLabel="Move down" onPress={() => move(index, 1)} hitSlop={8}>
                <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
              </Pressable>
              <Pressable
                accessibilityLabel="Remove exercise"
                onPress={() => setItems((current) => current.filter((_, i) => i !== index))}
                hitSlop={8}
              >
                <Ionicons name="trash-outline" size={20} color={colors.danger} />
              </Pressable>
            </View>
            <Stepper label="Sets" value={item.targetSets} min={1} max={20} onChange={(targetSets) => update(index, { targetSets })} />
            <Stepper
              label="Rest"
              value={item.restSeconds ?? defaultRestSeconds}
              step={15}
              min={MIN_REST_SECONDS}
              max={MAX_REST_SECONDS}
              format={formatClock}
              onChange={(restSeconds) => update(index, { restSeconds })}
            />
          </View>
        ))}
        <Button label="Add exercise" variant="secondary" onPress={() => setPickerOpen(true)} />
        {onDelete && <Button label="Delete routine" variant="danger" onPress={onDelete} />}
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: spacing.lg + insets.bottom }]}>
        <Button label="Save" onPress={() => onSave({ name, notes: initial?.notes ?? null, exercises: items })} />
      </View>
      <ExercisePickerModal
        visible={pickerOpen}
        exercises={exercises}
        excludeIds={items.map((item) => item.exerciseId)}
        onPick={(exerciseId) => {
          setItems((current) => [...current, { exerciseId, targetSets: 3, restSeconds: null }]);
          setPickerOpen(false);
        }}
        onClose={() => setPickerOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.md },
  card: { backgroundColor: colors.surface, borderRadius: 12, padding: spacing.lg, gap: spacing.sm },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  exerciseName: { flex: 1, color: colors.text, fontSize: 16, fontWeight: '600' },
  footer: { padding: spacing.lg, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
});
