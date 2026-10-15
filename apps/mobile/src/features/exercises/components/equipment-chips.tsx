import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { EQUIPMENT, type Equipment } from '../../../db/schema';
import { colors, spacing } from '../../../ui/theme';

interface EquipmentChipsProps {
  value: Equipment | undefined;
  onChange(value: Equipment | undefined): void;
  allowAll: boolean;
}

export function EquipmentChips({ value, onChange, allowAll }: EquipmentChipsProps) {
  const options: (Equipment | undefined)[] = allowAll ? [undefined, ...EQUIPMENT] : [...EQUIPMENT];
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.container}>
      {options.map((option) => (
        <Pressable
          key={option ?? 'all'}
          onPress={() => onChange(option)}
          style={[styles.chip, option === value && styles.selected]}
          accessibilityState={{ selected: option === value }}
        >
          <Text style={styles.label}>{option ?? 'all'}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm, paddingVertical: spacing.sm },
  chip: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs + 2, borderRadius: 16, backgroundColor: colors.surfaceAlt },
  selected: { backgroundColor: colors.primary },
  label: { color: colors.text, textTransform: 'capitalize' },
});
