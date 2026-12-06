import { StyleSheet, Text, type TextProps } from 'react-native';
import { colors } from './theme';

export type TextVariant = 'display' | 'title' | 'label' | 'body' | 'muted' | 'number';

interface AppTextProps extends TextProps {
  variant?: TextVariant;
}

export function AppText({ variant = 'body', style, ...rest }: AppTextProps) {
  return <Text style={[textStyles[variant], style]} {...rest} />;
}

export const textStyles = StyleSheet.create({
  display: { fontWeight: '700', fontSize: 26, lineHeight: 32, color: colors.text },
  title: { fontWeight: '700', fontSize: 17, lineHeight: 22, color: colors.text },
  label: { fontWeight: '500', fontSize: 13, color: colors.textMuted },
  body: { fontSize: 15, color: colors.text },
  muted: { fontSize: 13, color: colors.textMuted },
  number: { fontSize: 16, fontWeight: '800', color: colors.text, fontVariant: ['tabular-nums'] },
});
