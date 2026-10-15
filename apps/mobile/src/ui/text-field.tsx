import { StyleSheet, TextInput, type TextInputProps } from 'react-native';
import { colors, spacing } from './theme';

export function TextField({ style, ...rest }: TextInputProps) {
  return <TextInput placeholderTextColor={colors.textMuted} style={[styles.input, style]} {...rest} />;
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: colors.surfaceAlt,
    color: colors.text,
    borderRadius: 10,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: 16,
  },
});
