import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { KeypadField } from '../../../ui/keypad/keypad-field';
import { colors } from '../../../ui/theme';
import { columnStyles, setCellStyles } from '../../workouts/components/set-row-view';
import { formatInput, parseReps, parseWeight } from '../../workouts/set-input';
import type { RoutineSetInput } from '../routine-repository';
import { useT } from '../../../i18n/use-language';
import { Tappable } from '../../../ui/tappable';

interface TemplateSetRowProps {
  fieldKey: string;
  order: [number, number];
  label: string;
  set: RoutineSetInput;
  canRemove: boolean;
  onChange(set: RoutineSetInput): void;
  onRemove(): void;
}

export function TemplateSetRow({ fieldKey, order, label, set, canRemove, onChange, onRemove }: TemplateSetRowProps) {
  const [weight, setWeight] = useState(formatInput(set.weightKg));
  const [reps, setReps] = useState(formatInput(set.reps));
  const t = useT();

  return (
    <View style={columnStyles.row}>
      <Text style={[columnStyles.set, setCellStyles.label, { textAlign: 'center' }]}>{label}</Text>
      <KeypadField
        fieldId={`${fieldKey}:weight`}
        kind="weight"
        order={[...order, 0]}
        style={[columnStyles.input, setCellStyles.input]}
        value={weight}
        onChangeText={(text) => {
          setWeight(text);
          onChange({ ...set, weightKg: parseWeight(text) });
        }}
        placeholder="—"
        placeholderTextColor={colors.textMuted}
        accessibilityLabel={t('workout.setWeightKg', { label })}
      />
      <KeypadField
        fieldId={`${fieldKey}:reps`}
        kind="reps"
        order={[...order, 1]}
        style={[columnStyles.input, setCellStyles.input]}
        value={reps}
        onChangeText={(text) => {
          setReps(text);
          onChange({ ...set, reps: parseReps(text) });
        }}
        placeholder="—"
        placeholderTextColor={colors.textMuted}
        accessibilityLabel={t('workout.setReps', { label })}
      />
      <Tappable haptic="tick"
        style={columnStyles.check}
        onPress={onRemove}
        disabled={!canRemove}
        hitSlop={4}
        accessibilityRole="button"
        accessibilityLabel={t('workout.removeSet', { label })}
      >
        <Ionicons name="remove-circle-outline" size={22} color={canRemove ? colors.textMuted : colors.surfaceAlt} />
      </Tappable>
    </View>
  );
}
