import { RECORD_KINDS, type ExerciseRecords } from '@workout/domain';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing } from '../../../ui/theme';
import { formatRecord, RECORD_LABEL_KEYS } from '../record-format';
import { useT } from '../../../i18n/use-language';

export function ExerciseRecordsView({ records }: { records: ExerciseRecords }) {
  const t = useT();
  return (
    <View style={styles.card}>
      {RECORD_KINDS.map((kind) => (
        <View key={kind} style={styles.row}>
          <Text style={styles.label}>{t(RECORD_LABEL_KEYS[kind])}</Text>
          <Text style={styles.value}>{formatRecord(kind, records[kind], t('exercises.repsUnit'))}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: spacing.lg, gap: spacing.md },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { color: colors.textMuted, fontWeight: '600', fontSize: 13 },
  value: { color: colors.accent, fontSize: 17, fontWeight: '800', fontVariant: ['tabular-nums'] },
});
