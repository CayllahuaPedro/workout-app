import Ionicons from '@expo/vector-icons/Ionicons';
import { router, Tabs } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, SectionList, StyleSheet, Text, TextInput, View } from 'react-native';
import { EQUIPMENT, MUSCLE_GROUPS, type Equipment, type MuscleGroup } from '../../src/db/schema';
import { useQuery } from '../../src/db/use-query';
import { alphabetSections } from '../../src/features/exercises/alphabet-sections';
import { ExerciseRow } from '../../src/features/exercises/components/exercise-row';
import { filterExercises, toggleValue } from '../../src/features/exercises/exercise-filter';
import { listExercises, type Exercise } from '../../src/features/exercises/exercise-repository';
import { useExerciseName, useExerciseSearchNames, useT } from '../../src/i18n/use-language';
import { BottomSheet } from '../../src/ui/bottom-sheet';
import { Button } from '../../src/ui/button';
import { EmptyState } from '../../src/ui/empty-state';
import { PillGroup } from '../../src/ui/pill-group';
import { colors, radii, spacing } from '../../src/ui/theme';
import { Tappable } from '../../src/ui/tappable';

interface HeaderActionsProps {
  filtering: boolean;
  onSearch(): void;
  onFilter(): void;
}

function HeaderActions({ filtering, onSearch, onFilter }: HeaderActionsProps) {
  const t = useT();
  return (
    <View style={styles.headerActions}>
      <HeaderIcon name="search" label={t('exercises.search')} onPress={onSearch} />
      <HeaderIcon name={filtering ? 'funnel' : 'funnel-outline'} active={filtering} label={t('exercises.filters')} onPress={onFilter} />
      <HeaderIcon name="add" label={t('exercises.create')} onPress={() => router.push('/exercise/new')} />
    </View>
  );
}

function HeaderIcon({ name, label, active, onPress }: { name: keyof typeof Ionicons.glyphMap; label: string; active?: boolean; onPress(): void }) {
  return (
    <Tappable haptic="press" onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={spacing.sm} style={styles.headerIcon}>
      <Ionicons name={name} size={24} color={active ? colors.accent : colors.text} />
    </Tappable>
  );
}

export default function ExercisesScreen() {
  const t = useT();
  const exerciseName = useExerciseName();
  const searchNames = useExerciseSearchNames();
  const [searching, setSearching] = useState(false);
  const [search, setSearch] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [muscleGroups, setMuscleGroups] = useState<MuscleGroup[]>([]);
  const [equipments, setEquipments] = useState<Equipment[]>([]);
  const library = useQuery((ctx) => listExercises(ctx), []);
  const query = search.trim();
  const filtered = useMemo(
    () => filterExercises(library, { search: query, muscleGroups, equipments }, searchNames),
    [library, query, muscleGroups, equipments, searchNames],
  );
  const sections = useMemo(() => (query ? [] : alphabetSections(filtered, (item) => exerciseName(item.name))), [filtered, query, exerciseName]);
  const filtering = muscleGroups.length > 0 || equipments.length > 0;

  function closeSearch() {
    setSearch('');
    setSearching(false);
  }

  const open = (item: Exercise) => router.push(`/exercise/${item.id}`);
  const empty = <EmptyState message={t('exercises.noMatch')} />;

  return (
    <View style={styles.container}>
      <Tabs.Screen
        options={{ headerRight: () => <HeaderActions filtering={filtering} onSearch={() => setSearching(true)} onFilter={() => setFiltersOpen(true)} /> }}
      />
      {searching && (
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color={colors.textMuted} />
          <TextInput
            autoFocus
            value={search}
            onChangeText={setSearch}
            placeholder={t('exercises.search')}
            placeholderTextColor={colors.textMuted}
            style={styles.searchInput}
            returnKeyType="search"
          />
          <Tappable haptic="press" onPress={closeSearch} accessibilityRole="button" accessibilityLabel={t('exercises.closeSearch')} hitSlop={spacing.sm}>
            <Ionicons name="close" size={20} color={colors.textMuted} />
          </Tappable>
        </View>
      )}
      {query ? (
        <FlatList
          data={filtered}
          keyExtractor={(exercise) => exercise.id}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => <ExerciseRow exercise={item} onPress={() => open(item)} />}
          ListEmptyComponent={empty}
        />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(exercise) => exercise.id}
          keyboardShouldPersistTaps="handled"
          stickySectionHeadersEnabled={false}
          initialNumToRender={20}
          renderSectionHeader={({ section }) => <Text style={styles.sectionTitle}>{section.title}</Text>}
          renderItem={({ item }) => <ExerciseRow exercise={item} onPress={() => open(item)} />}
          ListEmptyComponent={empty}
        />
      )}
      <BottomSheet visible={filtersOpen} title={t('exercises.filters')} onClose={() => setFiltersOpen(false)}>
        <View style={styles.filters}>
          <Text style={styles.filterLabel}>{t('exercises.muscleGroup')}</Text>
          <PillGroup
            options={MUSCLE_GROUPS}
            selected={muscleGroups}
            formatLabel={(value) => t(`muscle.${value}`)}
            onToggle={(value) => setMuscleGroups((current) => toggleValue(current, value))}
          />
          <Text style={styles.filterLabel}>{t('exercises.equipment')}</Text>
          <PillGroup
            options={EQUIPMENT}
            selected={equipments}
            formatLabel={(value) => t(`equipment.${value}`)}
            onToggle={(value) => setEquipments((current) => toggleValue(current, value))}
          />
          {filtering && (
            <Button
              label={t('exercises.clearFilters')}
              variant="secondary"
              onPress={() => {
                setMuscleGroups([]);
                setEquipments([]);
              }}
            />
          )}
        </View>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerActions: { flexDirection: 'row', alignItems: 'center', paddingRight: spacing.sm },
  headerIcon: { paddingHorizontal: spacing.md },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginHorizontal: spacing.lg,
    marginTop: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
  },
  searchInput: { flex: 1, color: colors.text, fontSize: 16, paddingVertical: spacing.sm },
  sectionTitle: { color: colors.text, fontSize: 20, fontWeight: '700', paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.xs },
  filters: { gap: spacing.sm, paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  filterLabel: { color: colors.textMuted, fontSize: 13, fontWeight: '600', marginTop: spacing.sm },
});
