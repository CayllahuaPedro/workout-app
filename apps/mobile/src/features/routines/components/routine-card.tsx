import { StyleSheet, View } from 'react-native';
import { AppText } from '../../../ui/app-text';
import { Button } from '../../../ui/button';
import { Card } from '../../../ui/card';
import { spacing } from '../../../ui/theme';
import type { RoutineSummary } from '../routine-repository';

interface RoutineCardProps {
  routine: RoutineSummary;
  startDisabled: boolean;
  onStart(): void;
  onEdit(): void;
}

function exerciseCountLabel(count: number): string {
  return count === 1 ? '1 exercise' : `${count} exercises`;
}

export function RoutineCard({ routine, startDisabled, onStart, onEdit }: RoutineCardProps) {
  return (
    <Card onPress={onEdit} accessibilityLabel={`Edit ${routine.name}`} style={styles.card}>
      <View style={styles.info}>
        <AppText variant="title" numberOfLines={1}>
          {routine.name}
        </AppText>
        <AppText variant="label">{exerciseCountLabel(routine.exerciseNames.length)}</AppText>
        <AppText variant="muted" numberOfLines={2}>
          {routine.exerciseNames.join(' · ') || 'No exercises'}
        </AppText>
      </View>
      <Button label="Start" onPress={onStart} disabled={startDisabled} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg },
  info: { flex: 1, gap: spacing.xs },
});
