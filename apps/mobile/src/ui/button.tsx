import { Pressable, StyleSheet, Text, type GestureResponderEvent, type PressableProps } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { haptics } from './haptics';
import { SPRING } from './motion/presets';
import { colors, fonts, radii, spacing } from './theme';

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
      <Text style={[styles.label, variant === 'primary' && styles.onAccent, variant === 'danger' && styles.onDanger]}>{label}</Text>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: { paddingVertical: spacing.md, paddingHorizontal: spacing.lg, borderRadius: radii.md, alignItems: 'center', borderWidth: 1, borderColor: 'transparent' },
  primary: { backgroundColor: colors.accent },
  secondary: { backgroundColor: 'transparent', borderColor: colors.border },
  danger: { backgroundColor: colors.danger },
  onDanger: { color: colors.onAccent },
  disabled: { opacity: 0.4 },
  label: { color: colors.text, fontFamily: fonts.display, fontSize: 16, letterSpacing: 1, textTransform: 'uppercase' },
  onAccent: { color: colors.onAccent },
});
