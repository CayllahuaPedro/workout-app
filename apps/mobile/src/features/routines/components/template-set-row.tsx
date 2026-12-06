import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { colors } from '../../../ui/theme';
import { columnStyles, setCellStyles } from '../../workouts/components/set-row-view';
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

  return (
    <View style={columnStyles.row}>
      <Text style={[columnStyles.set, setCellStyles.label, { textAlign: 'center' }]}>{label}</Text>
      <TextInput
        style={[columnStyles.input, setCellStyles.input]}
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
        style={[columnStyles.input, setCellStyles.input]}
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
        style={columnStyles.check}
        onPress={onRemove}
        disabled={!canRemove}
        hitSlop={4}
        accessibilityRole="button"
        accessibilityLabel={`Remove set ${label}`}
      >
        <Ionicons name="remove-circle-outline" size={22} color={canRemove ? colors.textMuted : colors.surfaceAlt} />
      </Pressable>
    </View>
  );
}
