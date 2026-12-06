import { Pressable, StyleSheet, Text, type GestureResponderEvent, type PressableProps } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { haptics } from './haptics';
import { SPRING } from './motion/presets';
import { colors, radii, spacing } from './theme';

type Variant = 'primary' | 'secondary' | 'danger';

interface ButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  label: string;
  variant?: Variant;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Button({ label, variant = 'primary', disabled, onPressIn, onPressOut, onPress, ...rest }: ButtonProps) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  function pressIn(event: GestureResponderEvent) {
    scale.value = withSpring(0.96, SPRING);
    onPressIn?.(event);
  }

  function pressOut(event: GestureResponderEvent) {
    scale.value = withSpring(1, SPRING);
    onPressOut?.(event);
  }

  function press(event: GestureResponderEvent) {
    if (variant === 'primary') haptics.light();
    onPress?.(event);
  }

  return (
    <AnimatedPressable
      accessibilityRole="button"
      disabled={disabled}
      onPressIn={pressIn}
      onPressOut={pressOut}
      onPress={press}
      style={[styles.base, styles[variant], disabled && styles.disabled, animatedStyle]}
      {...rest}
    >
      <Text style={[styles.label, variant === 'primary' ? styles.onAccent : [styles.textLabel, variant === 'danger' && styles.dangerLabel]]}>{label}</Text>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: { paddingVertical: spacing.md, paddingHorizontal: spacing.lg, borderRadius: radii.md, alignItems: 'center' },
  primary: { backgroundColor: colors.accent },
  secondary: { paddingVertical: spacing.sm },
  danger: { paddingVertical: spacing.sm },
  disabled: { opacity: 0.4 },
  label: { fontWeight: '700', fontSize: 16 },
  onAccent: { color: colors.onAccent },
  textLabel: { color: colors.accent, fontSize: 15, fontWeight: '600', letterSpacing: 1.2, textTransform: 'uppercase' },
  dangerLabel: { color: colors.danger },
});
