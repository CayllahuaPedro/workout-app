import { useIsFocused } from 'expo-router';
import { useCallback, useMemo, useSyncExternalStore, type DependencyList } from 'react';
import { appContext } from './client';
import type { RepoContext } from './context';
import { getDbVersion, subscribeToDbChanges } from './db-changes';

const ignoreChanges = () => () => {};

export function useQuery<T>(query: (ctx: RepoContext) => T, deps: DependencyList): T {
  const focused = useIsFocused();
  const subscribe = useCallback((listener: () => void) => (focused ? subscribeToDbChanges(listener) : ignoreChanges()), [focused]);
  const version = useSyncExternalStore(subscribe, getDbVersion);
  return useMemo(() => query(appContext), [version, ...deps]);
}

export function useQueryByDeps<T>(query: (ctx: RepoContext) => T, deps: DependencyList): T {
  return useMemo(() => query(appContext), deps);
}
