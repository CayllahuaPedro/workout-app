import { StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing } from './theme';
import { Tappable } from './tappable';

interface SegmentedControlProps<T extends string> {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange(value: T): void;
}

export function SegmentedControl<T extends string>({ options, value, onChange }: SegmentedControlProps<T>) {
  return (
    <View style={styles.container}>
      {options.map((option) => (
        <Tappable haptic="tick"
          key={option.value}
          accessibilityRole="tab"
          accessibilityState={{ selected: option.value === value }}
          onPress={() => onChange(option.value)}
          style={[styles.segment, option.value === value && styles.selected]}
        >
          <Text style={[styles.label, option.value === value && styles.selectedLabel]}>{option.label}</Text>
        </Tappable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radii.md, padding: spacing.xs, gap: spacing.xs },
  segment: { flex: 1, paddingVertical: spacing.sm, borderRadius: radii.sm, alignItems: 'center' },
  selected: { backgroundColor: colors.accent },
  label: { color: colors.textMuted, fontWeight: '600', fontSize: 14 },
  selectedLabel: { color: colors.onAccent },
});
