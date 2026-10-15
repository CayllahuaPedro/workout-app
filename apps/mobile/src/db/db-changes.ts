import { appContext } from './client';
import type { RepoContext } from './context';

let version = 0;
const listeners = new Set<() => void>();

export function subscribeToDbChanges(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getDbVersion(): number {
  return version;
}

export function mutate<T>(action: (ctx: RepoContext) => T): T {
  const result = action(appContext);
  version += 1;
  listeners.forEach((listener) => listener());
  return result;
}
