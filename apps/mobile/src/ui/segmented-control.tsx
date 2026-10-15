import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from './theme';

interface SegmentedControlProps<T extends string> {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange(value: T): void;
}

export function SegmentedControl<T extends string>({ options, value, onChange }: SegmentedControlProps<T>) {
  return (
    <View style={styles.container}>
      {options.map((option) => (
        <Pressable
          key={option.value}
          accessibilityRole="tab"
          accessibilityState={{ selected: option.value === value }}
          onPress={() => onChange(option.value)}
          style={[styles.segment, option.value === value && styles.selected]}
        >
          <Text style={styles.label}>{option.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', backgroundColor: colors.surfaceAlt, borderRadius: 10, padding: spacing.xs, gap: spacing.xs },
  segment: { flex: 1, paddingVertical: spacing.sm, borderRadius: 8, alignItems: 'center' },
  selected: { backgroundColor: colors.primary },
  label: { color: colors.text, fontWeight: '600' },
});
