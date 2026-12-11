import { StyleSheet, Text, View } from 'react-native';
import { formatClock } from '../../../ui/format';
import { colors, spacing } from '../../../ui/theme';

export function RestDivider({ seconds }: { seconds: number }) {
  return (
    <View style={styles.row}>
      <View style={styles.line} />
      <Text style={styles.time}>{formatClock(seconds)}</Text>
      <View style={styles.line} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xs },
  line: { flex: 1, height: 3, borderRadius: 2, backgroundColor: colors.restLine },
  time: { color: colors.accent, fontSize: 17, fontWeight: '500', fontVariant: ['tabular-nums'] },
});
