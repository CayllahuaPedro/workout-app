import { drizzle } from 'drizzle-orm/sql-js';
import { migrate } from 'drizzle-orm/sql-js/migrator';
import initSqlJs from 'sql.js';
import type { RepoContext } from '../src/db/context';
import * as schema from '../src/db/schema';

const SQL = await initSqlJs();

export interface TestContext extends RepoContext {
  advance(ms?: number): void;
}

export function createTestContext(): TestContext {
  const sqlite = new SQL.Database();
  sqlite.run('PRAGMA foreign_keys = ON;');
  const db = drizzle(sqlite, { schema });
  migrate(db, { migrationsFolder: './drizzle' });

  let clock = 1_700_000_000_000;
  let sequence = 0;
  return {
    db,
    now: () => clock,
    newId: () => `id-${++sequence}`,
    advance: (ms = 1_000) => {
      clock += ms;
    },
  };
}
