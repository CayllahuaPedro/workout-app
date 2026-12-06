import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';
import { BottomSheet } from './bottom-sheet';
import { colors, radii, spacing } from './theme';

interface SelectFieldProps<T extends string> {
  title: string;
  options: readonly T[];
  value: T | undefined;
  onChange(value: T | undefined): void;
  formatLabel(option: T): string;
  allLabel?: string;
  placeholder?: string;
  style?: StyleProp<ViewStyle>;
}

export function SelectField<T extends string>({ title, options, value, onChange, formatLabel, allLabel, placeholder, style }: SelectFieldProps<T>) {
  const [open, setOpen] = useState(false);
  const choices: (T | undefined)[] = allLabel ? [undefined, ...options] : [...options];
  const filtering = allLabel !== undefined && value !== undefined;
  const current = value === undefined ? (allLabel ?? placeholder ?? title) : formatLabel(value);

  function select(option: T | undefined) {
    onChange(option);
    setOpen(false);
  }

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        style={[styles.trigger, filtering && styles.triggerActive, style]}
        accessibilityRole="button"
        accessibilityLabel={`${title}: ${current}`}
      >
        <Text style={[styles.triggerLabel, filtering && styles.accent, value === undefined && !allLabel && styles.muted]} numberOfLines={1}>
          {current}
        </Text>
        <Ionicons name="chevron-down" size={16} color={filtering ? colors.accent : colors.textMuted} />
      </Pressable>
      <BottomSheet visible={open} title={title} onClose={() => setOpen(false)}>
        <ScrollView>
          {choices.map((option) => {
            const selected = option === value;
            return (
              <Pressable
                key={option ?? 'all'}
                onPress={() => select(option)}
                style={({ pressed }) => [styles.option, pressed && styles.optionPressed]}
                accessibilityRole="button"
                accessibilityState={{ selected }}
              >
                <Text style={[styles.optionLabel, selected && styles.accent]}>{option === undefined ? allLabel : formatLabel(option)}</Text>
                {selected && <Ionicons name="checkmark" size={20} color={colors.accent} />}
              </Pressable>
            );
          })}
        </ScrollView>
      </BottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  triggerActive: { borderColor: colors.accent, backgroundColor: colors.accentTint },
  triggerLabel: { flexShrink: 1, color: colors.text, fontSize: 15, fontWeight: '600' },
  muted: { color: colors.textMuted, fontWeight: '400' },
  accent: { color: colors.accent },
  option: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg, paddingVertical: spacing.md + 2 },
  optionPressed: { backgroundColor: colors.surface },
  optionLabel: { color: colors.text, fontSize: 16 },
});
