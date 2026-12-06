import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { BottomSheet } from '../../../ui/bottom-sheet';
import { Button } from '../../../ui/button';
import { colors, radii, spacing } from '../../../ui/theme';
import { useT } from '../../../i18n/use-language';

interface RoutineActionsSheetProps {
  routineName: string | undefined;
  onClose(): void;
  onEdit(): void;
  onRename(name: string): boolean;
  onDelete(): void;
}

export function RoutineActionsSheet({ routineName, onClose, onEdit, onRename, onDelete }: RoutineActionsSheetProps) {
  const [draftName, setDraftName] = useState<string | null>(null);
  const t = useT();

  function close() {
    setDraftName(null);
    onClose();
  }

  function saveName() {
    if (draftName !== null && onRename(draftName)) close();
  }

  return (
    <BottomSheet avoidKeyboard={draftName !== null} visible={routineName !== undefined} title={draftName === null ? (routineName ?? '') : t('routines.renameTitle')} onClose={close}>
      {draftName === null ? (
        <View>
          <Action icon="create-outline" label={t('routines.edit')} onPress={onEdit} />
          <Action icon="pencil-outline" label={t('routines.rename')} onPress={() => setDraftName(routineName ?? '')} />
          <Action icon="trash-outline" label={t('routines.delete')} destructive onPress={onDelete} />
        </View>
      ) : (
        <View style={styles.rename}>
          <TextInput
            style={styles.input}
            value={draftName}
            onChangeText={setDraftName}
            autoFocus
            selectTextOnFocus
            returnKeyType="done"
            onSubmitEditing={saveName}
            placeholder={t('routines.name')}
            placeholderTextColor={colors.textMuted}
            accessibilityLabel={t('routines.name')}
          />
          <Button label={t('routines.saveName')} onPress={saveName} disabled={!draftName.trim()} />
        </View>
      )}
    </BottomSheet>
  );
}

interface ActionProps {
  icon: ComponentProps<typeof Ionicons>['name'];
  label: string;
  destructive?: boolean;
  onPress(): void;
}

function Action({ icon, label, destructive, onPress }: ActionProps) {
  const color = destructive ? colors.danger : colors.text;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.action, pressed && styles.pressed]} accessibilityRole="button">
      <Ionicons name={icon} size={22} color={color} />
      <Text style={[styles.actionLabel, { color }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  action: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingHorizontal: spacing.lg, paddingVertical: spacing.md + 2 },
  pressed: { backgroundColor: colors.surface },
  actionLabel: { fontSize: 16 },
  rename: { gap: spacing.md, paddingHorizontal: spacing.lg, paddingTop: spacing.xs },
  input: { backgroundColor: colors.surface, color: colors.text, borderRadius: radii.md, padding: spacing.md, fontSize: 17, borderWidth: 1, borderColor: colors.accent },
});
