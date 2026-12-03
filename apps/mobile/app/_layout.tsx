import { BarlowCondensed_600SemiBold, BarlowCondensed_800ExtraBold, useFonts } from '@expo-google-fonts/barlow-condensed';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import migrations from '../drizzle/migrations';
import { appContext, db } from '../src/db/client';
import { prepareExerciseLibrary } from '../src/features/exercises/catalog/prepare-exercise-library';
import { setupRestTimerNotifications } from '../src/features/rest-timer/rest-timer-notifications';
import { restTimerStore } from '../src/features/rest-timer/rest-timer-store';
import { colors, fonts, spacing } from '../src/ui/theme';

export default function RootLayout() {
  const { success, error } = useMigrations(db, migrations);
  const [fontsLoaded, fontError] = useFonts({ BarlowCondensed_600SemiBold, BarlowCondensed_800ExtraBold });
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

  if (!ready || !(fontsLoaded || fontError)) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerShadowVisible: false,
          headerTintColor: colors.text,
          headerTitleStyle: { fontFamily: fonts.display, fontSize: 22 },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background, padding: spacing.xl },
  error: { color: colors.danger, textAlign: 'center' },
});
