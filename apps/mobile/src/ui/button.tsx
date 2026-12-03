import { Pressable, StyleSheet, Text, type PressableProps } from 'react-native';
import { colors, fonts, radii, spacing } from './theme';

type Variant = 'primary' | 'secondary' | 'danger';

interface ButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  label: string;
  variant?: Variant;
}

export function Button({ label, variant = 'primary', disabled, ...rest }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      style={({ pressed }) => [styles.base, styles[variant], pressed && styles.pressed, disabled && styles.disabled]}
      {...rest}
    >
      <Text style={[styles.label, variant === 'primary' && styles.onAccent]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { paddingVertical: spacing.md, paddingHorizontal: spacing.lg, borderRadius: radii.md, alignItems: 'center', borderWidth: 1, borderColor: 'transparent' },
  primary: { backgroundColor: colors.accent },
  secondary: { backgroundColor: 'transparent', borderColor: colors.border },
  danger: { backgroundColor: colors.danger },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.4 },
  label: { color: colors.text, fontFamily: fonts.display, fontSize: 16, letterSpacing: 1, textTransform: 'uppercase' },
  onAccent: { color: colors.onAccent },
});
