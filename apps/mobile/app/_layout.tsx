import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import migrations from '../drizzle/migrations';
import { appContext, db } from '../src/db/client';
import { prepareExerciseLibrary } from '../src/features/exercises/catalog/prepare-exercise-library';
import { setupRestTimerNotifications } from '../src/features/rest-timer/rest-timer-notifications';
import { restTimerStore } from '../src/features/rest-timer/rest-timer-store';
import { DialogHost } from '../src/ui/dialog/dialog-host';
import { KeypadHost } from '../src/ui/keypad/keypad-host';
import { colors, spacing } from '../src/ui/theme';

export default function RootLayout() {
  const { success, error } = useMigrations(db, migrations);
  const [ready, setReady] = useState(false);
  const [startupError, setStartupError] = useState<Error | null>(null);

  useEffect(() => {
    if (!success) return;
    try {
      prepareExerciseLibrary(appContext);
    } catch (caught) {
      setStartupError(caught instanceof Error ? caught : new Error(String(caught)));
      return;
    }
    restTimerStore.hydrate();
    void setupRestTimerNotifications();
    setReady(true);
  }, [success]);

  const failure = error ?? startupError;
  if (failure) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Database error: {failure.message}</Text>
      </View>
    );
  }

  if (!ready) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.bar },
          headerShadowVisible: false,
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: '700', fontSize: 18 },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="workout/[id]" options={{ animation: 'slide_from_bottom' }} />
      </Stack>
      <KeypadHost />
      <DialogHost />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bar },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background, padding: spacing.xl },
  error: { color: colors.danger, textAlign: 'center' },
});
