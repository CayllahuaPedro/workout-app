import { router } from 'expo-router';
import { SectionList, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useQuery } from '../../src/db/use-query';
import { WorkoutHistoryCard } from '../../src/features/workouts/components/workout-history-card';
import { buildHistoryEntries, groupByMonth } from '../../src/features/workouts/workout-history';
import { listFinishedWorkouts } from '../../src/features/workouts/workout-repository';
import { AppText } from '../../src/ui/app-text';
import { EmptyState } from '../../src/ui/empty-state';
import { formatMonthTitle } from '../../src/ui/format';
import { useEntrance } from '../../src/ui/motion/use-entrance';
import { colors, spacing } from '../../src/ui/theme';
import { useLanguageSettings, useT } from '../../src/i18n/use-language';

export default function HistoryScreen() {
  const sections = useQuery((ctx) => groupByMonth(buildHistoryEntries(listFinishedWorkouts(ctx))), []);
  const entrance = useEntrance(false);
  const t = useT();
  const { appLanguage } = useLanguageSettings();

  return (
    <SectionList
      sections={sections}
      keyExtractor={(entry) => entry.id}
      contentContainerStyle={styles.content}
      stickySectionHeadersEnabled={false}
      renderSectionHeader={({ section }) => (
        <View style={styles.header}>
          <AppText style={styles.month}>{formatMonthTitle(section.monthStart, appLanguage)}</AppText>
          <AppText variant="muted">
            {section.data.length === 1 ? t('history.workoutCountOne') : t('history.workoutCountMany', { count: section.data.length })}
          </AppText>
        </View>
      )}
      renderItem={({ item, index }) => (
        <Animated.View entering={entrance(index)} style={styles.item}>
          <WorkoutHistoryCard entry={item} onPress={() => router.push(`/workout/${item.id}`)} />
        </Animated.View>
      )}
      ListEmptyComponent={<EmptyState message={t('history.empty')} />}
    />
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg },
  header: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: spacing.md, paddingBottom: spacing.md },
  month: { flexShrink: 1, color: colors.text, fontSize: 26, lineHeight: 32, fontWeight: '700' },
  item: { marginBottom: spacing.md },
});
