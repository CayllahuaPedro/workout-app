import { eq } from 'drizzle-orm';
import type { RepoContext } from '../../db/context';
import { settings } from '../../db/schema';

export const DEFAULT_REST_SECONDS = 120;
export const MIN_REST_SECONDS = 15;
export const MAX_REST_SECONDS = 600;
const DEFAULT_REST_KEY = 'default_rest_seconds';

export function getSetting({ db }: RepoContext, key: string): string | undefined {
  return db.select().from(settings).where(eq(settings.key, key)).get()?.value;
}

export function setSetting({ db }: RepoContext, key: string, value: string): void {
  db.insert(settings).values({ key, value }).onConflictDoUpdate({ target: settings.key, set: { value } }).run();
}

export function deleteSetting({ db }: RepoContext, key: string): void {
  db.delete(settings).where(eq(settings.key, key)).run();
}

export function getDefaultRestSeconds(ctx: RepoContext): number {
  const stored = Number(getSetting(ctx, DEFAULT_REST_KEY));
  return Number.isInteger(stored) && stored >= MIN_REST_SECONDS && stored <= MAX_REST_SECONDS ? stored : DEFAULT_REST_SECONDS;
}

export function setDefaultRestSeconds(ctx: RepoContext, seconds: number): void {
  if (!Number.isInteger(seconds) || seconds < MIN_REST_SECONDS || seconds > MAX_REST_SECONDS) {
    throw new Error(`Rest time must be between ${MIN_REST_SECONDS} and ${MAX_REST_SECONDS} seconds`);
  }
  setSetting(ctx, DEFAULT_REST_KEY, String(seconds));
}
