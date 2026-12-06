import { buildProgressionSeries, type ExerciseSession, type ProgressionMetric } from '@workout/domain';
import { useMemo } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { spacing } from '../../../ui/theme';
import { ProgressionChart } from './progression-chart';
import { useT } from '../../../i18n/use-language';
import type { StringKey } from '../../../i18n/strings';

const CHARTS: readonly { metric: ProgressionMetric; titleKey: StringKey }[] = [
  { metric: 'estimatedOneRepMax', titleKey: 'exercises.chartOneRepMax' },
  { metric: 'maxWeightKg', titleKey: 'exercises.chartMaxWeight' },
  { metric: 'volume', titleKey: 'exercises.chartVolume' },
];

export function ExerciseCharts({ sessions }: { sessions: ExerciseSession[] }) {
  const t = useT();
  const series = useMemo(
    () => CHARTS.map(({ metric, titleKey }) => ({ metric, title: t(titleKey), points: buildProgressionSeries(sessions, metric) })),
    [sessions, t],
  );

  return (
    <ScrollView contentContainerStyle={styles.content}>
      {series.map(({ metric, title, points }) => (
        <ProgressionChart key={metric} title={title} unit="kg" points={points} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md, paddingBottom: spacing.xl },
});
