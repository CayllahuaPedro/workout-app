import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../../ui/app-text';
import { formatShortDate } from '../../../ui/format';
import { colors, radii, spacing } from '../../../ui/theme';
import type { RoutineSummary } from '../routine-repository';
import { routineSummaryLine } from '../routine-summary-line';

interface RoutineCardProps {
  routine: RoutineSummary;
  onStart(): void;
  onMenu(): void;
}

export function RoutineCard({ routine, onStart, onMenu }: RoutineCardProps) {
  return (
    <Pressable
      onPress={onStart}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={`Start ${routine.name}`}
    >
      <View style={styles.header}>
        <AppText variant="title" style={styles.name} numberOfLines={2}>
          {routine.name}
        </AppText>
        <Pressable onPress={onMenu} hitSlop={12} accessibilityRole="button" accessibilityLabel={`Options for ${routine.name}`}>
          <Ionicons name="ellipsis-horizontal" size={20} color={colors.accent} />
        </Pressable>
      </View>
      <AppText variant="muted" style={styles.summary} numberOfLines={3}>
        {routineSummaryLine(routine.exercises)}
      </AppText>
      <View style={styles.footer}>
        <Ionicons name="time" size={16} color={colors.textMuted} />
        <AppText variant="muted">{routine.lastPerformedAt === null ? 'Not done yet' : formatShortDate(routine.lastPerformedAt)}</AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, padding: spacing.lg, gap: spacing.md },
  pressed: { backgroundColor: colors.surface },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  name: { flex: 1, fontSize: 18, lineHeight: 23 },
  summary: { fontSize: 15, lineHeight: 20, flexGrow: 1 },
  footer: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
