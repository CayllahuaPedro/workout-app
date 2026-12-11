import Ionicons from '@expo/vector-icons/Ionicons';
import type { PreviousSet } from '@workout/domain';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing } from '../../../ui/theme';
import { CheckPop } from '../../../ui/check-pop';
import { KeypadField } from '../../../ui/keypad/keypad-field';
import { formatInput, nextSetType, parseReps, parseWeight, type SetDraft } from '../set-input';
import type { SetPatch, SetRow } from '../workout-repository';
import { useT } from '../../../i18n/use-language';
import { Tappable } from '../../../ui/tappable';

interface SetRowViewProps {
  order: [number, number];
  label: string;
  set: SetRow;
  previous: PreviousSet | undefined;
  onChange(patch: SetPatch): void;
  onToggle(draft: SetDraft): void;
  onRemove(): void;
}

export function SetRowView({ order, label, set, previous, onChange, onToggle, onRemove }: SetRowViewProps) {
  const [weight, setWeight] = useState(formatInput(set.weightKg));
  const [reps, setReps] = useState(formatInput(set.reps));
  const t = useT();

  useEffect(() => {
    setWeight(formatInput(set.weightKg));
    setReps(formatInput(set.reps));
  }, [set.updatedAt]);

  const done = set.completedAt !== null;

  return (
    <View style={[columnStyles.row, done && styles.done]}>
      <Tappable haptic="tick"
        style={columnStyles.set}
        onPress={() => onChange({ type: nextSetType(set.type) })}
        onLongPress={onRemove}
        accessibilityLabel={t('workout.changeSetType')}
      >
        <Text style={[setCellStyles.label, set.type !== 'normal' && styles.special]}>{label}</Text>
      </Tappable>
      <Text style={[columnStyles.previous, styles.previous]}>{previous ? `${previous.weightKg} × ${previous.reps}` : '—'}</Text>
      <KeypadField
        fieldId={`${set.id}:weight`}
        kind="weight"
        order={[...order, 0]}
        style={[columnStyles.input, setCellStyles.input]}
        value={weight}
        onChangeText={setWeight}
        onBlur={() => onChange({ weightKg: parseWeight(weight) })}
        placeholder={previous ? String(previous.weightKg) : ''}
        placeholderTextColor={colors.textMuted}
        accessibilityLabel={t('workout.weightKg')}
      />
      <KeypadField
        fieldId={`${set.id}:reps`}
        kind="reps"
        order={[...order, 1]}
        style={[columnStyles.input, setCellStyles.input]}
        value={reps}
        onChangeText={setReps}
        onBlur={() => onChange({ reps: parseReps(reps) })}
        placeholder={previous ? String(previous.reps) : ''}
        placeholderTextColor={colors.textMuted}
        accessibilityLabel={t('workout.reps')}
      />
      <Tappable
        style={[columnStyles.check, styles.check, done && styles.checkDone]}
        onPress={() => onToggle({ weightKg: parseWeight(weight), reps: parseReps(reps) })}
        accessibilityLabel={done ? t('workout.markNotDone') : t('workout.markDone')}
      >
        <CheckPop active={done}>
          <Ionicons name="checkmark" size={18} color={done ? colors.onAccent : colors.textMuted} />
        </CheckPop>
      </Tappable>
    </View>
  );
}

export const columnStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xs, paddingHorizontal: spacing.xs },
  set: { flex: 0.6, alignItems: 'center' },
  previous: { flex: 1.4, textAlign: 'center' },
  input: { flex: 1 },
  check: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
});

export const setCellStyles = StyleSheet.create({
  label: { color: colors.accent, fontWeight: '900', fontSize: 16, fontVariant: ['tabular-nums'] },
  input: { backgroundColor: colors.surfaceAlt, color: colors.text, borderRadius: radii.sm, paddingVertical: spacing.sm, textAlign: 'center', fontSize: 17, fontWeight: '800', fontVariant: ['tabular-nums'] },
});

const styles = StyleSheet.create({
  done: { backgroundColor: colors.accentTint, borderRadius: radii.sm },
  special: { color: colors.warning },
  previous: { color: colors.textMuted, fontSize: 13 },
  check: { borderRadius: radii.sm, backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: colors.border },
  checkDone: { backgroundColor: colors.accent, borderColor: colors.accent },
});
