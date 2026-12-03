import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { toggleFilter } from './toggle-filter';
import { colors, spacing } from './theme';

interface FilterChipsProps<T extends string> {
  options: readonly T[];
  value: T | undefined;
  onChange(value: T | undefined): void;
  allowAll: boolean;
  formatLabel?(option: T): string;
}

export function FilterChips<T extends string>({ options, value, onChange, allowAll, formatLabel }: FilterChipsProps<T>) {
  const choices: (T | undefined)[] = allowAll ? [undefined, ...options] : [...options];

  function select(option: T | undefined) {
    if (allowAll) onChange(toggleFilter(value, option));
    else if (option !== undefined) onChange(option);
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.container}
    >
      {choices.map((option) => (
        <Pressable
          key={option ?? 'all'}
          onPress={() => select(option)}
          style={[styles.chip, option === value && styles.selected]}
          accessibilityRole="button"
          accessibilityState={{ selected: option === value }}
        >
          <Text style={styles.label}>{option === undefined ? 'All' : (formatLabel?.(option) ?? option)}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm, paddingVertical: spacing.xs },
  chip: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs + 2, borderRadius: 16, backgroundColor: colors.surfaceAlt },
  selected: { backgroundColor: colors.primary },
  label: { color: colors.text, textTransform: 'capitalize' },
});
