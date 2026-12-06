import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { durationDigitsToSeconds, formatDurationDigits, secondsToDurationDigits } from '../../../ui/keypad/duration-input';
import { KeypadField } from '../../../ui/keypad/keypad-field';
import { colors, radii, spacing } from '../../../ui/theme';
import { MAX_REST_SECONDS, MIN_REST_SECONDS } from '../../settings/settings-repository';
import { useT } from '../../../i18n/use-language';

interface RestTimerFieldProps {
  fieldId: string;
  order: number[];
  seconds: number;
  onChange(seconds: number): void;
}

export function RestTimerField({ fieldId, order, seconds, onChange }: RestTimerFieldProps) {
  const [digits, setDigits] = useState(secondsToDurationDigits(seconds));
  const t = useT();

  function commit() {
    const clamped = Math.min(MAX_REST_SECONDS, Math.max(MIN_REST_SECONDS, durationDigitsToSeconds(digits)));
    setDigits(secondsToDurationDigits(clamped));
    onChange(clamped);
  }

  return (
    <View style={styles.row}>
      <Text style={styles.label}>{t('routines.restTimer')}</Text>
      <KeypadField
        fieldId={fieldId}
        kind="duration"
        order={order}
        value={digits}
        onChangeText={setDigits}
        format={formatDurationDigits}
        onBlur={commit}
        style={styles.value}
        accessibilityLabel={t('routines.restTimer')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { color: colors.textMuted, fontSize: 14, fontWeight: '600' },
  value: {
    color: colors.accent,
    fontSize: 18,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
    minWidth: 72,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
  },
});
