import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../../ui/button';
import { colors, spacing } from '../../../ui/theme';
import type { RoutineSummary } from '../routine-repository';

interface RoutineCardProps {
  routine: RoutineSummary;
  startDisabled: boolean;
  onStart(): void;
  onEdit(): void;
}

export function RoutineCard({ routine, startDisabled, onStart, onEdit }: RoutineCardProps) {
  return (
    <View style={styles.card}>
      <Pressable style={styles.info} onPress={onEdit} accessibilityLabel={`Edit ${routine.name}`}>
        <Text style={styles.name}>{routine.name}</Text>
        <Text style={styles.exercises} numberOfLines={2}>
          {routine.exerciseNames.join(', ') || 'No exercises'}
        </Text>
      </Pressable>
      <Button label="Start" onPress={onStart} disabled={startDisabled} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surface, borderRadius: 12, padding: spacing.lg },
  info: { flex: 1 },
  name: { color: colors.text, fontSize: 17, fontWeight: '700' },
  exercises: { color: colors.textMuted, fontSize: 13, marginTop: spacing.xs },
});
