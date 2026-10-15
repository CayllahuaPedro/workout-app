import type { BaseSQLiteDatabase } from 'drizzle-orm/sqlite-core';
import type * as schema from './schema';

export type Db = BaseSQLiteDatabase<'sync', any, typeof schema>;

export interface RepoContext {
  db: Db;
  now: () => number;
  newId: () => string;
}
