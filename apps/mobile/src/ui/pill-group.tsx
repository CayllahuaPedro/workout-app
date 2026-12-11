import { StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing } from './theme';
import { Tappable } from './tappable';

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
          <Tappable haptic="tick"
            key={option}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: active }}
            onPress={() => onToggle(option)}
            style={[styles.pill, active && styles.active]}
          >
            <Text style={[styles.label, active && styles.activeLabel]}>{formatLabel(option)}</Text>
          </Tappable>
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
