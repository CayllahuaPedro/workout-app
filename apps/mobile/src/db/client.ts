import { drizzle } from 'drizzle-orm/expo-sqlite';
import { randomUUID } from 'expo-crypto';
import { openDatabaseSync } from 'expo-sqlite';
import type { RepoContext } from './context';
import * as schema from './schema';

const sqlite = openDatabaseSync('workout.db');
sqlite.execSync('PRAGMA foreign_keys = ON;');

export const db = drizzle(sqlite, { schema });

export const appContext: RepoContext = { db, now: Date.now, newId: randomUUID };
