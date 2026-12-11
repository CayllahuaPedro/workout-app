import { StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing } from './theme';
import { useT } from '../i18n/use-language';
import { Tappable } from './tappable';

interface StepperProps {
  label: string;
  value: number;
  step?: number;
  min: number;
  max: number;
  format?: (value: number) => string;
  onChange(value: number): void;
}

export function Stepper({ label, value, step = 1, min, max, format = String, onChange }: StepperProps) {
  const t = useT();
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Tappable haptic="tick" accessibilityLabel={t('common.decrease', { label })} onPress={() => onChange(Math.max(min, value - step))} style={styles.button}>
        <Text style={styles.buttonText}>−</Text>
      </Tappable>
      <Text style={styles.value}>{format(value)}</Text>
      <Tappable haptic="tick" accessibilityLabel={t('common.increase', { label })} onPress={() => onChange(Math.min(max, value + step))} style={styles.button}>
        <Text style={styles.buttonText}>+</Text>
      </Tappable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  label: { flex: 1, color: colors.textMuted, fontWeight: '600', fontSize: 13 },
  button: { width: 40, height: 40, borderRadius: radii.md, backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: colors.accent, fontSize: 22, fontWeight: '700' },
  value: { minWidth: 56, textAlign: 'center', color: colors.text, fontSize: 18, fontWeight: '800', fontVariant: ['tabular-nums'] },
});
