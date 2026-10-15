import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import type { Equipment } from '../../src/db/schema';
import { useQuery } from '../../src/db/use-query';
import { EquipmentChips } from '../../src/features/exercises/components/equipment-chips';
import { ExerciseRow } from '../../src/features/exercises/components/exercise-row';
import { listExercises } from '../../src/features/exercises/exercise-repository';
import { Button } from '../../src/ui/button';
import { EmptyState } from '../../src/ui/empty-state';
import { TextField } from '../../src/ui/text-field';
import { spacing } from '../../src/ui/theme';

export default function ExercisesScreen() {
  const [search, setSearch] = useState('');
  const [equipment, setEquipment] = useState<Equipment | undefined>();
  const items = useQuery((ctx) => listExercises(ctx, { search, equipment }), [search, equipment]);

  return (
    <View style={styles.container}>
      <View style={styles.filters}>
        <TextField placeholder="Search exercises" value={search} onChangeText={setSearch} />
        <EquipmentChips value={equipment} onChange={setEquipment} allowAll />
      </View>
      <FlatList
        data={items}
        keyExtractor={(exercise) => exercise.id}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => <ExerciseRow exercise={item} onPress={() => router.push(`/exercise/${item.id}`)} />}
        ListEmptyComponent={<EmptyState message="No exercises match." />}
        ListFooterComponent={
          <View style={styles.footer}>
            <Button label="Create exercise" variant="secondary" onPress={() => router.push('/exercise/new')} />
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  filters: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  footer: { padding: spacing.lg },
});
