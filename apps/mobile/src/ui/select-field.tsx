import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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
  const insets = useSafeAreaInsets();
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
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)} statusBarTranslucent>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)} accessibilityLabel="Close" />
        <Animated.View entering={SlideInDown.duration(220)} style={[styles.sheet, { paddingBottom: insets.bottom + spacing.md }]}>
          <View style={styles.handle} />
          <Text style={styles.title}>{title}</Text>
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
        </Animated.View>
      </Modal>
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
  backdrop: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)' },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    maxHeight: '70%',
    backgroundColor: colors.bar,
    borderTopLeftRadius: radii.lg + 6,
    borderTopRightRadius: radii.lg + 6,
    paddingTop: spacing.sm,
  },
  handle: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: colors.border, marginBottom: spacing.md },
  title: { color: colors.text, fontSize: 17, fontWeight: '700', paddingHorizontal: spacing.lg, marginBottom: spacing.sm },
  option: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg, paddingVertical: spacing.md + 2 },
  optionPressed: { backgroundColor: colors.surface },
  optionLabel: { color: colors.text, fontSize: 16 },
});
