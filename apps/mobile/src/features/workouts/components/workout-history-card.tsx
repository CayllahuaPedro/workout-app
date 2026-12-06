import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../../ui/app-text';
import { formatDateTime, formatDuration, formatKg, formatSetResult } from '../../../ui/format';
import { colors, radii, spacing } from '../../../ui/theme';
import type { HistoryEntry } from '../workout-history';
import { useExerciseName, useLanguageSettings, useT } from '../../../i18n/use-language';

const ICON_SIZE = 16;

interface WorkoutHistoryCardProps {
  entry: HistoryEntry;
  onPress(): void;
}

export function WorkoutHistoryCard({ entry, onPress }: WorkoutHistoryCardProps) {
  const t = useT();
  const exerciseName = useExerciseName();
  const { appLanguage } = useLanguageSettings();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={entry.name}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View>
        <AppText variant="title" numberOfLines={1}>
          {entry.name}
        </AppText>
        <AppText variant="muted">{formatDateTime(entry.startedAt, appLanguage)}</AppText>
      </View>
      {entry.exercises.length === 0 ? (
        <AppText variant="muted">{t('history.noExercises')}</AppText>
      ) : (
        <View style={styles.table}>
          <View style={styles.row}>
            <AppText style={[styles.heading, styles.name]}>{t('history.sets')}</AppText>
            <AppText style={[styles.heading, styles.best]}>{t('history.bestSet')}</AppText>
          </View>
          {entry.exercises.map((exercise) => (
            <View key={exercise.id} style={styles.row}>
              <AppText style={styles.name} numberOfLines={1}>
                {exercise.setCount} × {exerciseName(exercise.exerciseName)}
              </AppText>
              <AppText style={styles.best}>{exercise.bestSet ? formatSetResult(exercise.bestSet) : '—'}</AppText>
            </View>
          ))}
        </View>
      )}
      <View style={styles.footer}>
        <Stat icon={<Ionicons name="time-outline" size={ICON_SIZE} color={colors.textMuted} />} value={formatDuration(entry.durationMs)} />
        <Stat icon={<MaterialCommunityIcons name="weight-kilogram" size={ICON_SIZE} color={colors.textMuted} />} value={formatKg(entry.volume)} />
        {entry.recordCount > 0 && (
          <Stat
            icon={<Ionicons name="trophy-outline" size={ICON_SIZE} color={colors.textMuted} />}
            value={entry.recordCount === 1 ? t('history.recordCountOne') : t('history.recordCountMany', { count: entry.recordCount })}
          />
        )}
      </View>
    </Pressable>
  );
}

function Stat({ icon, value }: { icon: ReactNode; value: string }) {
  return (
    <View style={styles.stat}>
      {icon}
      <AppText variant="muted">{value}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, padding: spacing.lg, gap: spacing.md },
  pressed: { backgroundColor: colors.surface },
  table: { gap: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  heading: { fontWeight: '700' },
  name: { flex: 1 },
  best: { minWidth: 96, fontVariant: ['tabular-nums'] },
  footer: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg },
  stat: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
});
