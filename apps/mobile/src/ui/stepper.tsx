import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from './theme';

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
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Pressable accessibilityLabel={`Decrease ${label}`} onPress={() => onChange(Math.max(min, value - step))} style={styles.button}>
        <Text style={styles.buttonText}>−</Text>
      </Pressable>
      <Text style={styles.value}>{format(value)}</Text>
      <Pressable accessibilityLabel={`Increase ${label}`} onPress={() => onChange(Math.min(max, value + step))} style={styles.button}>
        <Text style={styles.buttonText}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  label: { flex: 1, color: colors.textMuted, fontSize: 14 },
  button: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: colors.text, fontSize: 20 },
  value: { minWidth: 56, textAlign: 'center', color: colors.text, fontSize: 16, fontWeight: '600' },
});
