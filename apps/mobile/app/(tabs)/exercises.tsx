import Ionicons from '@expo/vector-icons/Ionicons';
import { router, Tabs } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import type { Equipment, MuscleGroup } from '../../src/db/schema';
import { useQuery } from '../../src/db/use-query';
import { EquipmentSelect } from '../../src/features/exercises/components/equipment-select';
import { ExerciseRow } from '../../src/features/exercises/components/exercise-row';
import { MuscleGroupSelect } from '../../src/features/exercises/components/muscle-group-select';
import { filterExercises } from '../../src/features/exercises/exercise-filter';
import { listExercises } from '../../src/features/exercises/exercise-repository';
import { useExerciseSearchNames, useT } from '../../src/i18n/use-language';
import { EmptyState } from '../../src/ui/empty-state';
import { useEntrance } from '../../src/ui/motion/use-entrance';
import { TextField } from '../../src/ui/text-field';
import { colors, spacing } from '../../src/ui/theme';

function CreateExerciseButton() {
  const t = useT();
  return (
    <Pressable
      onPress={() => router.push('/exercise/new')}
      accessibilityRole="button"
      accessibilityLabel={t('exercises.create')}
      hitSlop={spacing.sm}
      style={styles.headerButton}
    >
      <Ionicons name="add" size={26} color={colors.accent} />
    </Pressable>
  );
}

export default function ExercisesScreen() {
  const t = useT();
  const [search, setSearch] = useState('');
  const [muscleGroup, setMuscleGroup] = useState<MuscleGroup | undefined>();
  const entrance = useEntrance(false);
  const [equipment, setEquipment] = useState<Equipment | undefined>();
  const library = useQuery((ctx) => listExercises(ctx, { muscleGroup, equipment }), [muscleGroup, equipment]);
  const searchNames = useExerciseSearchNames();
  const items = useMemo(() => filterExercises(library, { search }, searchNames), [library, search, searchNames]);

  return (
    <View style={styles.container}>
      <Tabs.Screen options={{ headerRight: CreateExerciseButton }} />
      <View style={styles.filters}>
        <TextField placeholder={t('exercises.search')} value={search} onChangeText={setSearch} />
        <View style={styles.selects}>
          <MuscleGroupSelect value={muscleGroup} onChange={setMuscleGroup} allowAll style={styles.select} />
          <EquipmentSelect value={equipment} onChange={setEquipment} allowAll style={styles.select} />
        </View>
      </View>
      <FlatList
        data={items}
        keyExtractor={(exercise) => exercise.id}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item, index }) => (
          <Animated.View entering={entrance(index)}>
            <ExerciseRow exercise={item} onPress={() => router.push(`/exercise/${item.id}`)} />
          </Animated.View>
        )}
        ListEmptyComponent={<EmptyState message={t('exercises.noMatch')} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  filters: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.xs, gap: spacing.sm },
  selects: { flexDirection: 'row', gap: spacing.sm },
  select: { flex: 1 },
  headerButton: { paddingHorizontal: spacing.lg },
});
