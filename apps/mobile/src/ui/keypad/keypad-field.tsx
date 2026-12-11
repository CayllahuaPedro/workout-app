import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import { StyleSheet, Text, type ColorValue, type StyleProp, type TextStyle } from 'react-native';
import { haptics } from '../haptics';
import { colors } from '../theme';
import { keypadStore, type KeypadField as KeypadFieldHandle } from './keypad-store';
import { useKeypadReveal } from './use-keypad';

interface KeypadFieldProps {
  fieldId: string;
  kind: KeypadFieldHandle['kind'];
  order: number[];
  value: string;
  onChangeText(text: string): void;
  onBlur?(): void;
  format?(text: string): string;
  placeholder?: string;
  placeholderTextColor?: ColorValue;
  style?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
}

export function KeypadField({
  fieldId,
  kind,
  order,
  value,
  onChangeText,
  onBlur,
  format,
  placeholder,
  placeholderTextColor,
  style,
  accessibilityLabel,
}: KeypadFieldProps) {
  const ref = useRef<Text>(null);
  const text = useRef(value);
  const change = useRef(onChangeText);
  const blur = useRef(onBlur);
  const fresh = useRef(false);
  const wasFocused = useRef(false);
  const reveal = useKeypadReveal();
  const revealRef = useRef(reveal);
  const focused = useSyncExternalStore(keypadStore.subscribe, () => keypadStore.isActive(fieldId));
  const orderKey = order.join(',');

  useLayoutEffect(() => {
    text.current = value;
    change.current = onChangeText;
    blur.current = onBlur;
    revealRef.current = reveal;
  });

  useEffect(() => {
    if (wasFocused.current && !focused) blur.current?.();
    wasFocused.current = focused;
  }, [focused]);

  function focus() {
    fresh.current = true;
    ref.current?.measureInWindow((_x, y, _width, height) => revealRef.current(y + height));
  }

  useEffect(
    () =>
      keypadStore.register({
        id: fieldId,
        kind,
        order,
        getText: () => text.current,
        setText: (next) => {
          text.current = next;
          fresh.current = false;
          change.current(next);
        },
        focus,
        blur: () => {},
        takeFreshInput: () => {
          const wasFresh = fresh.current;
          fresh.current = false;
          return wasFresh;
        },
      }),
    [fieldId, kind, orderKey],
  );

  const display = format ? format(value) : value;
  const empty = display === '';

  return (
    <Text
      ref={ref}
      style={[style, styles.field, focused && styles.focused, empty && placeholderTextColor !== undefined && { color: placeholderTextColor }]}
      onPress={() => {
        haptics.tick();
        focus();
        keypadStore.focused(fieldId);
      }}
      suppressHighlighting
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ text: empty ? placeholder : display }}
      accessibilityState={{ selected: focused }}
    >
      {empty ? (placeholder ?? '') : display}
    </Text>
  );
}

const styles = StyleSheet.create({
  field: { borderWidth: 1, borderColor: 'transparent' },
  focused: { borderColor: colors.accent },
});
