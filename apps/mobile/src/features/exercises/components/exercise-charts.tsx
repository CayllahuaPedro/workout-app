import { buildProgressionSeries, type ExerciseSession, type ProgressionMetric } from '@workout/domain';
import { useMemo } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { spacing } from '../../../ui/theme';
import { ProgressionChart } from './progression-chart';

const CHARTS: readonly { metric: ProgressionMetric; title: string }[] = [
  { metric: 'estimatedOneRepMax', title: 'Estimated 1RM' },
  { metric: 'maxWeightKg', title: 'Max weight' },
  { metric: 'volume', title: 'Session volume' },
];

export function ExerciseCharts({ sessions }: { sessions: ExerciseSession[] }) {
  const series = useMemo(
    () => CHARTS.map((chart) => ({ ...chart, points: buildProgressionSeries(sessions, chart.metric) })),
    [sessions],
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
