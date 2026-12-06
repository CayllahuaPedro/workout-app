import { defineChart, dot, lineY } from '@tanstack/charts';
import { Chart } from '@tanstack/charts/react-native';
import { scaleLinear } from '@tanstack/charts/scales/linear';
import type { ProgressionPoint } from '@workout/domain';
import { scaleUtc } from 'd3-scale';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing } from '../../../ui/theme';
import { useT } from '../../../i18n/use-language';

interface ProgressionChartProps {
  title: string;
  unit: string;
  points: ProgressionPoint[];
}

export function ProgressionChart({ title, unit, points }: ProgressionChartProps) {
  const t = useT();
  const definition = useMemo(
    () =>
      defineChart({
        marks: [lineY(points, { x: 'date', y: 'value' }), dot(points, { x: 'date', y: 'value' })],
        scales: {
          x: { scale: scaleUtc, nice: true },
          y: { scale: scaleLinear, nice: true, grid: true, axis: { label: unit } },
        },
      }),
    [points, unit],
  );

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      {points.length < 2 ? (
        <Text style={styles.empty}>{t('exercises.logTwo')}</Text>
      ) : (
        <Chart definition={definition} height={200} color={colors.accent} accessibilityLabel={t('exercises.overTime', { title })} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: spacing.md, gap: spacing.sm },
  title: { color: colors.text, fontWeight: '700', fontSize: 18 },
  empty: { color: colors.textMuted, paddingVertical: spacing.lg, textAlign: 'center' },
});
