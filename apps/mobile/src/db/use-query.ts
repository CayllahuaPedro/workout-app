import { useMemo, useSyncExternalStore, type DependencyList } from 'react';
import { appContext } from './client';
import type { RepoContext } from './context';
import { getDbVersion, subscribeToDbChanges } from './db-changes';

export function useQuery<T>(query: (ctx: RepoContext) => T, deps: DependencyList): T {
  const version = useSyncExternalStore(subscribeToDbChanges, getDbVersion);
  return useMemo(() => query(appContext), [version, ...deps]);
}
