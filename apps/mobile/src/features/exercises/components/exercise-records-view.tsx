import { RECORD_KINDS, type ExerciseRecords } from '@workout/domain';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radii, spacing } from '../../../ui/theme';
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
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, padding: spacing.lg, gap: spacing.md },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { color: colors.textMuted, fontFamily: fonts.displaySemi, fontSize: 13, letterSpacing: 1.2, textTransform: 'uppercase' },
  value: { color: colors.accent, fontSize: 17, fontWeight: '800', fontVariant: ['tabular-nums'] },
});
