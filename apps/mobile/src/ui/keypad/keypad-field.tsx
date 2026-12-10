import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { StyleSheet, TextInput, type TextInputProps } from 'react-native';
import { colors } from '../theme';
import { keypadStore, type KeypadField as KeypadFieldHandle } from './keypad-store';
import { useKeypadReveal } from './use-keypad';

interface KeypadFieldProps extends Omit<TextInputProps, 'value' | 'onChangeText'> {
  fieldId: string;
  kind: KeypadFieldHandle['kind'];
  order: number[];
  value: string;
  onChangeText(text: string): void;
  format?(text: string): string;
}

export function KeypadField({ fieldId, kind, order, value, onChangeText, format, onFocus, onBlur, style, ...rest }: KeypadFieldProps) {
  const ref = useRef<TextInput>(null);
  const text = useRef(value);
  const change = useRef(onChangeText);
  const fresh = useRef(false);
  const [focused, setFocused] = useState(false);
  const reveal = useKeypadReveal();

  useLayoutEffect(() => {
    text.current = value;
    change.current = onChangeText;
  });
  const orderKey = order.join(',');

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
        focus: () => ref.current?.focus(),
        blur: () => ref.current?.blur(),
        takeFreshInput: () => {
          const wasFresh = fresh.current;
          fresh.current = false;
          return wasFresh;
        },
      }),
    [fieldId, kind, orderKey],
  );

  return (
    <TextInput
      ref={ref}
      value={format ? format(value) : value}
      showSoftInputOnFocus={false}
      caretHidden
      style={[style, styles.field, focused && styles.focused]}
      onFocus={(event) => {
        fresh.current = true;
        setFocused(true);
        keypadStore.focused(fieldId);
        ref.current?.measureInWindow((_x, y, _width, height) => reveal(y + height));
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        keypadStore.blurred(fieldId);
        onBlur?.(event);
      }}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  field: { borderWidth: 1, borderColor: 'transparent' },
  focused: { borderColor: colors.accent },
});
