import { useProgressiveCount } from '../../../ui/use-progressive-count';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, Stack } from 'expo-router';
import { textStyles } from '../../../ui/app-text';
import { Button } from '../../../ui/button';
import { ReorderOverlay } from '../../../ui/drag-reorder/reorder-overlay';
import { useDragReorder } from '../../../ui/drag-reorder/use-drag-reorder';
import { columnHeaderStyle, ExerciseSetsCard } from '../../../ui/exercise-sets-card';
import { KeypadScrollView } from '../../../ui/keypad/keypad-scroll-view';
import { colors, spacing } from '../../../ui/theme';
import { ExercisePickerModal } from '../../exercises/components/exercise-picker-modal';
import { columnStyles } from '../../workouts/components/set-row-view';
import type { RoutineDetail, RoutineExerciseInput, RoutineSetInput } from '../routine-repository';
import { appendTemplateSet } from '../template-sets';
import { RestTimerField } from './rest-timer-field';
import { TemplateSetRow } from './template-set-row';
import { useExerciseName, useT } from '../../../i18n/use-language';

export interface RoutineDraft {
  name: string;
  notes: string | null;
  exercises: RoutineExerciseInput[];
}

interface EditorItem extends RoutineExerciseInput {
  exerciseName: string;
  setKeys: number[];
}

interface RoutineEditorProps {
  initial?: RoutineDetail;
  defaultRestSeconds: number;
  onSave(draft: RoutineDraft): void;
  onDelete?: () => void;
}

const INITIAL_CARDS = 2;

let nextSetKey = 0;

function keys(count: number): number[] {
  return Array.from({ length: count }, () => nextSetKey++);
}

export function RoutineEditor({ initial, defaultRestSeconds, onSave, onDelete }: RoutineEditorProps) {
  const [name, setName] = useState(initial?.name ?? '');
  const [items, setItems] = useState<EditorItem[]>(
    () =>
      initial?.exercises.map(({ exerciseId, exerciseName, restSeconds, sets }) => ({ exerciseId, exerciseName, restSeconds, sets, setKeys: keys(sets.length) })) ??
      [],
  );
  const [pickerOpen, setPickerOpen] = useState(false);
  const visibleCount = useProgressiveCount(items.length, INITIAL_CARDS);
  const insets = useSafeAreaInsets();
  const t = useT();
  const exerciseName = useExerciseName();
  const reorder = useDragReorder(
    items.map((item) => ({ id: item.exerciseId, name: exerciseName(item.exerciseName) })),
    (orderedIds) => setItems((current) => orderedIds.map((id) => current.find((item) => item.exerciseId === id)!)),
  );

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

  function save() {
    onSave({
      name,
      notes: initial?.notes ?? null,
      exercises: items.map(({ exerciseId, restSeconds, sets }) => ({ exerciseId, restSeconds, sets })),
    });
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerTitleAlign: 'center', headerRight: () => <Button label={t('common.save')} variant="secondary" onPress={save} /> }} />
      <Animated.View style={[styles.container, reorder.contentStyle]}>
        <KeypadScrollView
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 120 }]}
          keyboardShouldPersistTaps="handled"
          scrollEnabled={!reorder.dragging}
        >
          <TextInput
            style={[textStyles.display, styles.name]}
            placeholder={t('routines.name')}
            placeholderTextColor={colors.textMuted}
            value={name}
            onChangeText={setName}
            accessibilityLabel={t('routines.name')}
          />
          {items.slice(0, visibleCount).map((item, index) => (
            <ExerciseSetsCard
              key={item.exerciseId}
              name={exerciseName(item.exerciseName)}
              onAddSet={() => addSet(index)}
              onRemove={() => setItems((current) => current.filter((_, i) => i !== index))}
              onOpen={() => router.push(`/exercise/${item.exerciseId}`)}
              reorderGesture={reorder.gesture(item.exerciseId)}
              columns={
                <View style={columnStyles.row}>
                  <Text style={[columnStyles.set, columnHeaderStyle]}>{t('workout.columnSet')}</Text>
                  <Text style={[columnStyles.input, columnHeaderStyle]}>{t('workout.columnKg')}</Text>
                  <Text style={[columnStyles.input, columnHeaderStyle]}>{t('workout.columnReps')}</Text>
                  <View style={columnStyles.check} />
                </View>
              }
              footer={
                <View style={styles.rest}>
                  <RestTimerField
                    fieldId={`routine-rest-${item.exerciseId}`}
                    order={[index, Number.MAX_SAFE_INTEGER]}
                    seconds={item.restSeconds ?? defaultRestSeconds}
                    onChange={(restSeconds) => update(index, (current) => ({ ...current, restSeconds }))}
                  />
                </View>
              }
            >
              {item.sets.map((set, setIndex) => (
                <TemplateSetRow
                  key={item.setKeys[setIndex]}
                  fieldKey={`routine-set-${item.setKeys[setIndex]}`}
                  order={[index, setIndex]}
                  label={String(setIndex + 1)}
                  set={set}
                  canRemove={item.sets.length > 1}
                  onChange={(next) => updateSet(index, setIndex, next)}
                  onRemove={() => removeSet(index, setIndex)}
                />
              ))}
            </ExerciseSetsCard>
          ))}
          <View style={styles.actions}>
            <Button label={t('workout.addExercise')} variant="secondary" onPress={() => setPickerOpen(true)} />
            {onDelete && <Button label={t('routines.delete')} variant="danger" onPress={onDelete} />}
          </View>
        </KeypadScrollView>
      </Animated.View>
      <ReorderOverlay {...reorder.overlay} />
      <ExercisePickerModal
        visible={pickerOpen}
        excludeIds={items.map((item) => item.exerciseId)}
        onPick={(exercise) => {
          setItems((current) => [
            ...current,
            { exerciseId: exercise.id, exerciseName: exercise.name, restSeconds: null, sets: [{ weightKg: null, reps: null }], setKeys: keys(1) },
          ]);
          setPickerOpen(false);
        }}
        onClose={() => setPickerOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: spacing.md, gap: spacing.md },
  name: { paddingHorizontal: spacing.xs, paddingVertical: spacing.xs },
  rest: { marginTop: spacing.sm, paddingHorizontal: spacing.xs },
  actions: { gap: spacing.xs },
});
