import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import migrations from '../drizzle/migrations';
import { appContext, db } from '../src/db/client';
import { seedExercises } from '../src/features/exercises/exercise-repository';
import { EXERCISE_CATALOG } from '../src/features/exercises/catalog/exercise-catalog';
import { setupRestTimerNotifications } from '../src/features/rest-timer/rest-timer-notifications';
import { restTimerStore } from '../src/features/rest-timer/rest-timer-store';
import { colors, spacing } from '../src/ui/theme';

export default function RootLayout() {
  const { success, error } = useMigrations(db, migrations);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!success) return;
    seedExercises(appContext, EXERCISE_CATALOG, new Set());
    restTimerStore.hydrate();
    void setupRestTimerNotifications();
    setReady(true);
  }, [success]);

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Database error: {error.message}</Text>
      </View>
    );
  }

  if (!ready) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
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
