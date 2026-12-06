import { Pressable, StyleSheet, Text, View } from 'react-native';
import { haptics } from './haptics';
import { colors, radii, spacing } from './theme';

interface PillGroupProps<T extends string> {
  options: readonly T[];
  selected: readonly T[];
  formatLabel(value: T): string;
  onToggle(value: T): void;
}

export function PillGroup<T extends string>({ options, selected, formatLabel, onToggle }: PillGroupProps<T>) {
  return (
    <View style={styles.group}>
      {options.map((option) => {
        const active = selected.includes(option);
        return (
          <Pressable
            key={option}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: active }}
            onPress={() => {
              haptics.light();
              onToggle(option);
            }}
            style={[styles.pill, active && styles.active]}
          >
            <Text style={[styles.label, active && styles.activeLabel]}>{formatLabel(option)}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  pill: { paddingVertical: spacing.sm, paddingHorizontal: spacing.md, borderRadius: radii.pill, backgroundColor: colors.surfaceAlt },
  active: { backgroundColor: colors.accent },
  label: { color: colors.text, fontSize: 14, fontWeight: '500' },
  activeLabel: { color: colors.onAccent },
});
