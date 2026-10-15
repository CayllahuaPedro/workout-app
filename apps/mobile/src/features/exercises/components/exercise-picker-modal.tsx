import { useMemo, useState } from 'react';
import { FlatList, Modal, StyleSheet, View } from 'react-native';
import { Button } from '../../../ui/button';
import { TextField } from '../../../ui/text-field';
import { colors, spacing } from '../../../ui/theme';
import type { Exercise } from '../exercise-repository';
import { ExerciseRow } from './exercise-row';

interface ExercisePickerModalProps {
  visible: boolean;
  exercises: Exercise[];
  excludeIds: string[];
  onPick(exerciseId: string): void;
  onClose(): void;
}

export function ExercisePickerModal({ visible, exercises, excludeIds, onPick, onClose }: ExercisePickerModalProps) {
  const [search, setSearch] = useState('');
  const options = useMemo(() => {
    const query = search.trim().toLowerCase();
    const excluded = new Set(excludeIds);
    return exercises.filter((exercise) => !excluded.has(exercise.id) && exercise.name.toLowerCase().includes(query));
  }, [exercises, excludeIds, search]);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TextField autoFocus placeholder="Search exercises" value={search} onChangeText={setSearch} style={styles.search} />
          <Button label="Close" variant="secondary" onPress={onClose} />
        </View>
        <FlatList
          data={options}
          keyExtractor={(exercise) => exercise.id}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => (
            <ExerciseRow
              exercise={item}
              onPress={() => {
                setSearch('');
                onPick(item.id);
              }}
            />
          )}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingTop: spacing.xl },
  header: { flexDirection: 'row', gap: spacing.sm, paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  search: { flex: 1 },
});
