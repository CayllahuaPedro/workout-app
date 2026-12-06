import { StyleSheet, TextInput, type TextInputProps } from 'react-native';
import { colors, radii, spacing } from './theme';

export function TextField({ style, ...rest }: TextInputProps) {
  return <TextInput placeholderTextColor={colors.textMuted} style={[styles.input, style]} {...rest} />;
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.text,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    fontSize: 16,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
});
