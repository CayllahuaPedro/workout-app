import { StyleSheet, Text, type TextProps } from 'react-native';
import { colors, fonts } from './theme';

export type TextVariant = 'display' | 'title' | 'label' | 'body' | 'muted' | 'number';

interface AppTextProps extends TextProps {
  variant?: TextVariant;
}

export function AppText({ variant = 'body', style, ...rest }: AppTextProps) {
  return <Text style={[textStyles[variant], style]} {...rest} />;
}

export const textStyles = StyleSheet.create({
  display: { fontFamily: fonts.display, fontSize: 34, lineHeight: 36, color: colors.text, textTransform: 'uppercase', letterSpacing: -0.5 },
  title: { fontFamily: fonts.display, fontSize: 20, lineHeight: 24, color: colors.text, textTransform: 'uppercase' },
  label: { fontFamily: fonts.displaySemi, fontSize: 12, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 1.5 },
  body: { fontSize: 15, color: colors.text },
  muted: { fontSize: 13, color: colors.textMuted },
  number: { fontSize: 16, fontWeight: '800', color: colors.text, fontVariant: ['tabular-nums'] },
});
