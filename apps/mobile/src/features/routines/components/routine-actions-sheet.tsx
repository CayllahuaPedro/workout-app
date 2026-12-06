import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { BottomSheet } from '../../../ui/bottom-sheet';
import { Button } from '../../../ui/button';
import { colors, radii, spacing } from '../../../ui/theme';

interface RoutineActionsSheetProps {
  routineName: string | undefined;
  onClose(): void;
  onEdit(): void;
  onRename(name: string): boolean;
  onDelete(): void;
}

export function RoutineActionsSheet({ routineName, onClose, onEdit, onRename, onDelete }: RoutineActionsSheetProps) {
  const [draftName, setDraftName] = useState<string | null>(null);

  function close() {
    setDraftName(null);
    onClose();
  }

  function saveName() {
    if (draftName !== null && onRename(draftName)) close();
  }

  return (
    <BottomSheet visible={routineName !== undefined} title={draftName === null ? (routineName ?? '') : 'Rename routine'} onClose={close}>
      {draftName === null ? (
        <View>
          <Action icon="create-outline" label="Edit routine" onPress={onEdit} />
          <Action icon="pencil-outline" label="Rename" onPress={() => setDraftName(routineName ?? '')} />
          <Action icon="trash-outline" label="Delete routine" destructive onPress={onDelete} />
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
            placeholder="Routine name"
            placeholderTextColor={colors.textMuted}
            accessibilityLabel="Routine name"
          />
          <Button label="Save name" onPress={saveName} disabled={!draftName.trim()} />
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
