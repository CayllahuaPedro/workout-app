import { Pressable, type GestureResponderEvent, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { haptics, type HapticKind } from './haptics';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const PRESS_IN_MS = 70;
const PRESS_OUT_MS = 160;

export interface TappableProps extends Omit<PressableProps, 'style'> {
  style?: StyleProp<ViewStyle>;
  haptic?: HapticKind;
  hapticOnPressIn?: boolean;
  pressedScale?: number;
  pressedOpacity?: number;
}

export function Tappable({
  style,
  haptic,
  hapticOnPressIn = false,
  pressedScale = 0.92,
  pressedOpacity = 0.7,
  onPressIn,
  onPressOut,
  onPress,
  ...rest
}: TappableProps) {
  const pressed = useSharedValue(0);
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(pressed.get(), [0, 1], [1, pressedOpacity]),
    transform: [{ scale: interpolate(pressed.get(), [0, 1], [1, pressedScale]) }],
  }));

  function pressIn(event: GestureResponderEvent) {
    pressed.set(withTiming(1, { duration: PRESS_IN_MS }));
    if (haptic && hapticOnPressIn) haptics[haptic]();
    onPressIn?.(event);
  }

  function pressOut(event: GestureResponderEvent) {
    pressed.set(withTiming(0, { duration: PRESS_OUT_MS }));
    onPressOut?.(event);
  }

  function press(event: GestureResponderEvent) {
    if (haptic && !hapticOnPressIn) haptics[haptic]();
    onPress?.(event);
  }

  return <AnimatedPressable {...rest} style={[style, animatedStyle]} onPressIn={pressIn} onPressOut={pressOut} onPress={press} />;
}
