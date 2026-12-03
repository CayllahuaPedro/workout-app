import { defineChart, dot, lineY } from '@tanstack/charts';
import { Chart } from '@tanstack/charts/react-native';
import { scaleLinear } from '@tanstack/charts/scales/linear';
import type { ProgressionPoint } from '@workout/domain';
import { scaleUtc } from 'd3-scale';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radii, spacing } from '../../../ui/theme';

interface ProgressionChartProps {
  title: string;
  unit: string;
  points: ProgressionPoint[];
}

export function ProgressionChart({ title, unit, points }: ProgressionChartProps) {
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
        <Text style={styles.empty}>Log at least two workouts to see progress.</Text>
      ) : (
        <Chart definition={definition} height={200} color={colors.accent} accessibilityLabel={`${title} over time`} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, padding: spacing.md, gap: spacing.sm },
  title: { color: colors.text, fontFamily: fonts.display, fontSize: 18, textTransform: 'uppercase' },
  empty: { color: colors.textMuted, paddingVertical: spacing.lg, textAlign: 'center' },
});
