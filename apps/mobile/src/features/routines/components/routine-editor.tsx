import Ionicons from '@expo/vector-icons/Ionicons';
import { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../../../ui/button';
import { formatClock } from '../../../ui/format';
import { haptics } from '../../../ui/haptics';
import { ReorderList } from '../../../ui/reorder-list';
import { Stepper } from '../../../ui/stepper';
import { colors, spacing } from '../../../ui/theme';
import { ExercisePickerModal } from '../../exercises/components/exercise-picker-modal';
import type { Exercise } from '../../exercises/exercise-repository';
import { MAX_REST_SECONDS, MIN_REST_SECONDS } from '../../settings/settings-repository';
import type { RoutineDetail, RoutineExerciseInput, RoutineSetInput } from '../routine-repository';
import { appendTemplateSet } from '../template-sets';
import { templateColumns, TemplateSetRow } from './template-set-row';

export interface RoutineDraft {
  name: string;
  notes: string | null;
  exercises: RoutineExerciseInput[];
}

interface EditorItem extends RoutineExerciseInput {
  setKeys: number[];
}

interface RoutineEditorProps {
  initial?: RoutineDetail;
  exercises: Exercise[];
  defaultRestSeconds: number;
  onSave(draft: RoutineDraft): void;
  onDelete?: () => void;
}

export function RoutineEditor({ initial, exercises, defaultRestSeconds, onSave, onDelete }: RoutineEditorProps) {
  const nextKey = useRef(0);
  const keys = (count: number) => Array.from({ length: count }, () => nextKey.current++);
  const [name, setName] = useState(initial?.name ?? '');
  const [items, setItems] = useState<EditorItem[]>(
    () =>
      initial?.exercises.map(({ exerciseId, restSeconds, sets }) => ({ exerciseId, restSeconds, sets, setKeys: keys(sets.length) })) ?? [],
  );
  const [pickerOpen, setPickerOpen] = useState(false);
  const [reordering, setReordering] = useState(false);
  const insets = useSafeAreaInsets();
  const namesById = new Map(exercises.map((exercise) => [exercise.id, exercise.name]));

  function update(index: number, change: (item: EditorItem) => EditorItem) {
    setItems((current) => current.map((item, i) => (i === index ? change(item) : item)));
  }

  function updateSet(index: number, setIndex: number, set: RoutineSetInput) {
    update(index, (item) => ({ ...item, sets: item.sets.map((current, i) => (i === setIndex ? set : current)) }));
  }

  function addSet(index: number) {
    update(index, (item) => ({ ...item, sets: appendTemplateSet(item.sets), setKeys: [...item.setKeys, ...keys(1)] }));
  }

  function removeSet(index: number, setIndex: number) {
    update(index, (item) => ({
      ...item,
      sets: item.sets.filter((_, i) => i !== setIndex),
      setKeys: item.setKeys.filter((_, i) => i !== setIndex),
    }));
  }

  function startReorder() {
    haptics.light();
    setReordering(true);
  }

  function reorder(orderedIds: string[]) {
    setItems((current) => orderedIds.map((id) => current.find((item) => item.exerciseId === id)!));
  }

  function save() {
    onSave({
      name,
      notes: initial?.notes ?? null,
      exercises: items.map(({ exerciseId, restSeconds, sets }) => ({ exerciseId, restSeconds, sets })),
    });
  }

  return (
    <View style={styles.container}>
      {reordering ? (
        <ReorderList
          items={items.map((item) => ({ id: item.exerciseId, name: namesById.get(item.exerciseId) ?? 'Unknown exercise' }))}
          onReorder={reorder}
        />
      ) : (
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <TextInput
            style={styles.name}
            placeholder="Routine name"
            placeholderTextColor={colors.textMuted}
            value={name}
            onChangeText={setName}
            accessibilityLabel="Routine name"
          />
          {items.map((item, index) => {
            const rest = formatClock(item.restSeconds ?? defaultRestSeconds);
            return (
              <View key={item.exerciseId} style={styles.exercise}>
                <View style={styles.exerciseHeader}>
                  <Pressable
                    style={styles.titleButton}
                    onLongPress={startReorder}
                    delayLongPress={300}
                    accessibilityHint="Hold to reorder exercises"
                  >
                    <Text style={styles.exerciseName} numberOfLines={1}>
                      {namesById.get(item.exerciseId) ?? 'Unknown exercise'}
                    </Text>
                  </Pressable>
                  <Pressable
                    accessibilityLabel="Remove exercise"
                    onPress={() => setItems((current) => current.filter((_, i) => i !== index))}
                    hitSlop={8}
                  >
                    <Ionicons name="trash-outline" size={20} color={colors.danger} />
                  </Pressable>
                </View>
                <View style={templateColumns.row}>
                  <Text style={[templateColumns.set, styles.column]}>SET</Text>
                  <Text style={[templateColumns.input, styles.column]}>KG</Text>
                  <Text style={[templateColumns.input, styles.column]}>REPS</Text>
                  <View style={templateColumns.action} />
                </View>
                {item.sets.map((set, setIndex) => (
                  <View key={item.setKeys[setIndex]}>
                    <TemplateSetRow
                      label={String(setIndex + 1)}
                      set={set}
                      canRemove={item.sets.length > 1}
                      onChange={(next) => updateSet(index, setIndex, next)}
                      onRemove={() => removeSet(index, setIndex)}
                    />
                    <View style={styles.rest}>
                      <View style={styles.restLine} />
                      <Text style={styles.restText}>{rest}</Text>
                      <View style={styles.restLine} />
                    </View>
                  </View>
                ))}
                <Button label={`Add set (${rest})`} variant="secondary" onPress={() => addSet(index)} />
                <Stepper
                  label="Rest timer"
                  value={item.restSeconds ?? defaultRestSeconds}
                  step={15}
                  min={MIN_REST_SECONDS}
                  max={MAX_REST_SECONDS}
                  format={formatClock}
                  onChange={(restSeconds) => update(index, (current) => ({ ...current, restSeconds }))}
                />
              </View>
            );
          })}
          <Button label="Add exercise" variant="secondary" onPress={() => setPickerOpen(true)} />
          {onDelete && <Button label="Delete routine" variant="danger" onPress={onDelete} />}
        </ScrollView>
      )}
      <View style={[styles.footer, { paddingBottom: spacing.lg + insets.bottom }]}>
        {reordering ? <Button label="Done" onPress={() => setReordering(false)} /> : <Button label="Save" onPress={save} />}
      </View>
      <ExercisePickerModal
        visible={pickerOpen}
        exercises={exercises}
        excludeIds={items.map((item) => item.exerciseId)}
        onPick={(exerciseId) => {
          setItems((current) => [...current, { exerciseId, restSeconds: null, sets: [{ weightKg: null, reps: null }], setKeys: keys(1) }]);
          setPickerOpen(false);
        }}
        onClose={() => setPickerOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.xl },
  name: { color: colors.text, fontSize: 26, fontWeight: '700', paddingVertical: spacing.xs },
  exercise: { gap: spacing.xs },
  exerciseHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.sm },
  titleButton: { flex: 1 },
  exerciseName: { color: colors.accent, fontSize: 19, fontWeight: '600' },
  column: { color: colors.text, fontSize: 13, fontWeight: '600', letterSpacing: 1.5, textAlign: 'center' },
  rest: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xs },
  restLine: { flex: 1, height: 3, borderRadius: 2, backgroundColor: colors.accentTint },
  restText: { color: colors.accent, fontSize: 17, fontWeight: '500', fontVariant: ['tabular-nums'] },
  footer: { padding: spacing.lg, backgroundColor: colors.background },
});
