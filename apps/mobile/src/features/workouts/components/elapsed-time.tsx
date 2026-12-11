import { useEffect, useState } from 'react';
import { StyleSheet, Text, type StyleProp, type TextStyle } from 'react-native';
import { formatClock } from '../../../ui/format';
import { colors } from '../../../ui/theme';

export function ElapsedTime({ startedAt, style }: { startedAt: number; style?: StyleProp<TextStyle> }) {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1_000);
    return () => clearInterval(interval);
  }, []);

  return <Text style={[styles.text, style]}>{formatClock(Math.max(0, Math.floor((now - startedAt) / 1_000)))}</Text>;
}

const styles = StyleSheet.create({
  text: { color: colors.textMuted, fontSize: 17, fontWeight: '500', fontVariant: ['tabular-nums'] },
});
