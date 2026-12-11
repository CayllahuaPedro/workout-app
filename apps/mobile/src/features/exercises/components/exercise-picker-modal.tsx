import { useMemo, useState } from 'react';
import { FlatList, Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Equipment, MuscleGroup } from '../../../db/schema';
import { Button } from '../../../ui/button';
import { useExerciseSearchNames, useT } from '../../../i18n/use-language';
import { useEntrance } from '../../../ui/motion/use-entrance';
import { TextField } from '../../../ui/text-field';
import { colors, radii, spacing } from '../../../ui/theme';
import { emptyDraft, resumeDraft, type ExerciseDraft } from '../exercise-draft';
import { filterExercises } from '../exercise-filter';
import { listExercises, type Exercise } from '../exercise-repository';
import { useQuery } from '../../../db/use-query';
import { EquipmentSelect } from './equipment-select';
import { ExerciseForm } from './exercise-form';
import { ExerciseRow } from './exercise-row';
import { MuscleGroupSelect } from './muscle-group-select';

interface ExercisePickerModalProps {
  visible: boolean;
  excludeIds: string[];
  onPick(exercise: Exercise): void;
  onClose(): void;
}

type PickerView = 'list' | 'create';

export function ExercisePickerModal({ visible, excludeIds, onPick, onClose }: ExercisePickerModalProps) {
  const exercises = useQuery((ctx) => (visible ? listExercises(ctx) : []), [visible]);
  const insets = useSafeAreaInsets();
  const t = useT();
  const [view, setView] = useState<PickerView>('list');
  const searchNames = useExerciseSearchNames();
  const [search, setSearch] = useState('');
  const [muscleGroup, setMuscleGroup] = useState<MuscleGroup | undefined>();
  const [draft, setDraft] = useState<ExerciseDraft | undefined>();
  const [equipment, setEquipment] = useState<Equipment | undefined>();
  const options = useMemo(
    () => filterExercises(exercises, { search, muscleGroup, equipment, excludeIds }, searchNames),
    [exercises, search, muscleGroup, equipment, excludeIds, searchNames],
  );

  function reset() {
    setView('list');
    setSearch('');
    setMuscleGroup(undefined);
    setEquipment(undefined);
    setDraft(undefined);
  }

  function openCreate() {
    setDraft(resumeDraft(draft, search));
    setView('create');
  }

  function pick(exercise: Exercise) {
    reset();
    onPick(exercise);
  }

  function close() {
    reset();
    onClose();
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={view === 'create' ? () => setView('list') : close}
      statusBarTranslucent
      navigationBarTranslucent
    >
      <View style={[styles.container, { paddingTop: insets.top + spacing.sm }]}>
        {view === 'create' ? (
          <ScrollView contentContainerStyle={styles.createContent} keyboardShouldPersistTaps="handled">
            <View style={styles.header}>
              <Text style={styles.title}>{t('exercises.newTitle')}</Text>
              <Button label={t('common.back')} variant="secondary" onPress={() => setView('list')} />
            </View>
            <View style={styles.form}>
              <ExerciseForm draft={draft ?? emptyDraft(search.trim())} onDraftChange={setDraft} onSaved={pick} />
            </View>
          </ScrollView>
        ) : (
          <>
            <View style={styles.header}>
              <TextField placeholder={t('exercises.search')} value={search} onChangeText={setSearch} style={styles.search} />
              <Button label={t('common.new')} variant="secondary" onPress={openCreate} />
              <Button label={t('common.close')} variant="secondary" onPress={close} />
            </View>
            <View style={styles.filters}>
              <View style={styles.selects}>
                <MuscleGroupSelect value={muscleGroup} onChange={setMuscleGroup} allowAll style={styles.select} />
                <EquipmentSelect value={equipment} onChange={setEquipment} allowAll style={styles.select} />
              </View>
            </View>
            <ExerciseOptionList options={options} onPick={pick} onCreate={openCreate} />
          </>
        )}
      </View>
    </Modal>
  );
}

function ExerciseOptionList({ options, onPick, onCreate }: { options: Exercise[]; onPick(exercise: Exercise): void; onCreate(): void }) {
  const entrance = useEntrance(false);
  const insets = useSafeAreaInsets();
  const t = useT();
  return (
    <FlatList
      data={options}
      contentContainerStyle={{ paddingBottom: insets.bottom + spacing.lg }}
      keyExtractor={(exercise) => exercise.id}
      keyboardShouldPersistTaps="handled"
      renderItem={({ item, index }) => (
        <Animated.View entering={entrance(index)}>
          <ExerciseRow exercise={item} onPress={() => onPick(item)} />
        </Animated.View>
      )}
      ListEmptyComponent={
        <View style={styles.empty}>
          <Text style={styles.emptyText}>{t('exercises.noMatch')}</Text>
          <Button label={t('exercises.newTitle')} variant="secondary" onPress={onCreate} />
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  search: { flex: 1 },
  title: { flex: 1, color: colors.text, fontWeight: '700', fontSize: 26 },
  filters: { paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  selects: { flexDirection: 'row', gap: spacing.sm },
  select: { flex: 1 },
  createContent: { paddingBottom: spacing.xl, gap: spacing.md },
  empty: { padding: spacing.xl, gap: spacing.md, alignItems: 'center' },
  emptyText: { color: colors.textMuted },
  form: { paddingHorizontal: spacing.lg },
});
