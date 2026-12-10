import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, type ReactNode } from 'react';
import { BackHandler, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radii } from '../theme';
import type { KeypadKey } from './keypad-input';
import { KEY_GAP, KEY_HEIGHT, KEYPAD_PADDING } from './keypad-layout';
import { keypadStore } from './keypad-store';
import { useKeypadKind } from './use-keypad';
import { useT } from '../../i18n/use-language';

const ROWS: KeypadKey[][] = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['.', '0', 'backspace'],
];

const STEP_LABEL_KEYS = {
  weight: { minus: 'keypad.weightMinus', plus: 'keypad.weightPlus' },
  reps: { minus: 'keypad.repsMinus', plus: 'keypad.repsPlus' },
  duration: { minus: 'keypad.durationMinus', plus: 'keypad.durationPlus' },
} as const;

export function KeypadHost() {
  const kind = useKeypadKind();
  const insets = useSafeAreaInsets();
  const t = useT();
  const open = kind !== null;

  useEffect(() => {
    if (!open) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', keypadStore.back);
    return () => subscription.remove();
  }, [open]);

  if (kind === null) return null;

  return (
    <Animated.View
      entering={SlideInDown.duration(180)}
      exiting={SlideOutDown.duration(150)}
      style={[styles.keypad, { paddingBottom: KEYPAD_PADDING + insets.bottom }]}
    >
      <View style={styles.digits}>
        {ROWS.map((row) => (
          <View key={row.join('')} style={styles.row}>
            {row.map((key) =>
              key === '.' && kind !== 'weight' ? (
                <View key={key} style={styles.key} />
              ) : (
                <Key key={key} label={key === 'backspace' ? t('keypad.delete') : key} onPress={() => keypadStore.press(key)}>
                  {key === 'backspace' ? <Ionicons name="backspace-outline" size={24} color={colors.text} /> : <Text style={styles.digit}>{key}</Text>}
                </Key>
              ),
            )}
          </View>
        ))}
      </View>
      <View style={styles.side}>
        <Key label={t('keypad.hide')} style={styles.sideKey} onPress={() => keypadStore.hide()}>
          <Ionicons name="chevron-down" size={24} color={colors.text} />
        </Key>
        <View style={styles.stepCell}>
          <Key label={t(STEP_LABEL_KEYS[kind].minus)} onPress={() => keypadStore.step(-1)}>
            <Ionicons name="remove" size={24} color={colors.text} />
          </Key>
          <Key label={t(STEP_LABEL_KEYS[kind].plus)} onPress={() => keypadStore.step(1)}>
            <Ionicons name="add" size={24} color={colors.text} />
          </Key>
        </View>
        <Key label={t('keypad.nextField')} style={styles.next} onPress={() => keypadStore.next()}>
          <Text style={styles.nextText}>{t('keypad.next')}</Text>
        </Key>
      </View>
    </Animated.View>
  );
}

interface KeyProps {
  label: string;
  style?: StyleProp<ViewStyle>;
  onPress(): void;
  children: ReactNode;
}

function Key({ label, style, onPress, children }: KeyProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.key, style, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  keypad: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    gap: KEY_GAP,
    padding: KEYPAD_PADDING,
    backgroundColor: colors.bar,
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
  },
  digits: { flex: 3, gap: KEY_GAP },
  row: { flexDirection: 'row', gap: KEY_GAP },
  key: { flex: 1, height: KEY_HEIGHT, alignItems: 'center', justifyContent: 'center', borderRadius: radii.md },
  pressed: { backgroundColor: colors.surfaceAlt },
  digit: { color: colors.text, fontSize: 26, fontWeight: '500' },
  side: { flex: 1.2, gap: KEY_GAP },
  stepCell: { flexDirection: 'row', height: KEY_HEIGHT, borderRadius: radii.md, backgroundColor: colors.surface, overflow: 'hidden' },
  sideKey: { flex: undefined, alignSelf: 'stretch', backgroundColor: colors.surface },
  next: { flex: undefined, height: KEY_HEIGHT * 2 + KEY_GAP, alignSelf: 'stretch', backgroundColor: colors.accent },
  nextText: { color: colors.onAccent, fontSize: 15, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase' },
});
