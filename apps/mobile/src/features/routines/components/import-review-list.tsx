import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useT } from '../../../i18n/use-language';
import { colors, radii, spacing } from '../../../ui/theme';

export interface ImportReviewRow {
  key: string;
  importedName: string;
  matchName: string | null;
}

interface ImportReviewListProps {
  rows: ImportReviewRow[];
  onChange(key: string): void;
  onUnlink(key: string): void;
}

export function ImportReviewList({ rows, onChange, onUnlink }: ImportReviewListProps) {
  const t = useT();
  return (
    <View style={styles.list}>
      {rows.map((row) => (
        <Pressable
          key={row.key}
          onPress={() => onChange(row.key)}
          style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={t('routines.importChange', { name: row.importedName })}
        >
          <View style={styles.names}>
            <Text style={styles.imported} numberOfLines={1}>
              {row.importedName}
            </Text>
            <Text style={row.matchName ? styles.match : styles.created} numberOfLines={1}>
              {row.matchName ?? t('routines.importNew')}
            </Text>
          </View>
          {row.matchName && (
            <Pressable onPress={() => onUnlink(row.key)} hitSlop={8} accessibilityLabel={t('routines.importUnlink', { name: row.importedName })}>
              <Ionicons name="close-circle-outline" size={22} color={colors.textMuted} />
            </Pressable>
          )}
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  pressed: { opacity: 0.7 },
  names: { flex: 1, gap: 2 },
  imported: { color: colors.textMuted, fontSize: 13 },
  match: { color: colors.text, fontSize: 16, fontWeight: '600' },
  created: { color: colors.accent, fontSize: 16, fontWeight: '600' },
});
