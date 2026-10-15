import { RECORD_KINDS, type ExerciseRecords } from '@workout/domain';
import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../../../ui/theme';
import { formatRecord, RECORD_LABELS } from '../record-format';

export function ExerciseRecordsView({ records }: { records: ExerciseRecords }) {
  return (
    <View style={styles.card}>
      {RECORD_KINDS.map((kind) => (
        <View key={kind} style={styles.row}>
          <Text style={styles.label}>{RECORD_LABELS[kind]}</Text>
          <Text style={styles.value}>{formatRecord(kind, records[kind])}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: 12, padding: spacing.lg, gap: spacing.md },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { color: colors.textMuted, fontSize: 15 },
  value: { color: colors.text, fontSize: 15, fontWeight: '700' },
});
