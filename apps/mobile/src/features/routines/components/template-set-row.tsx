import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, radii, spacing } from '../../../ui/theme';
import { formatInput, parseReps, parseWeight } from '../../workouts/set-input';
import type { RoutineSetInput } from '../routine-repository';

interface TemplateSetRowProps {
  label: string;
  set: RoutineSetInput;
  canRemove: boolean;
  onChange(set: RoutineSetInput): void;
  onRemove(): void;
}

export function TemplateSetRow({ label, set, canRemove, onChange, onRemove }: TemplateSetRowProps) {
  const [weight, setWeight] = useState(formatInput(set.weightKg));
  const [reps, setReps] = useState(formatInput(set.reps));
  const [focused, setFocused] = useState<'weight' | 'reps' | null>(null);

  return (
    <View style={templateColumns.row}>
      <Text style={[templateColumns.set, styles.label]}>{label}</Text>
      <TextInput
        style={[templateColumns.input, styles.input, focused === 'weight' && styles.focused]}
        onFocus={() => setFocused('weight')}
        onBlur={() => setFocused(null)}
        value={weight}
        onChangeText={(text) => {
          setWeight(text);
          onChange({ ...set, weightKg: parseWeight(text) });
        }}
        keyboardType="decimal-pad"
        placeholder="—"
        placeholderTextColor={colors.textMuted}
        selectTextOnFocus
        accessibilityLabel={`Set ${label} weight in kilograms`}
      />
      <TextInput
        style={[templateColumns.input, styles.input, focused === 'reps' && styles.focused]}
        onFocus={() => setFocused('reps')}
        onBlur={() => setFocused(null)}
        value={reps}
        onChangeText={(text) => {
          setReps(text);
          onChange({ ...set, reps: parseReps(text) });
        }}
        keyboardType="number-pad"
        placeholder="—"
        placeholderTextColor={colors.textMuted}
        selectTextOnFocus
        accessibilityLabel={`Set ${label} reps`}
      />
      <Pressable
        style={templateColumns.action}
        onPress={onRemove}
        disabled={!canRemove}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={`Remove set ${label}`}
      >
        <Ionicons name="remove" size={22} color={canRemove ? colors.textMuted : colors.border} />
      </Pressable>
    </View>
  );
}

export const templateColumns = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xs },
  set: { width: 36, textAlign: 'center' },
  input: { flex: 1 },
  action: { width: 36, alignItems: 'center' },
});

const styles = StyleSheet.create({
  label: { color: colors.text, fontSize: 17, fontWeight: '600', fontVariant: ['tabular-nums'] },
  input: {
    backgroundColor: colors.surfaceAlt,
    color: colors.text,
    borderRadius: radii.md,
    paddingVertical: spacing.sm + 2,
    textAlign: 'center',
    fontSize: 19,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    borderWidth: 1,
    borderColor: 'transparent',
  },
  focused: { borderColor: colors.accent },
});
