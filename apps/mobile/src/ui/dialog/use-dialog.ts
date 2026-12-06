import { useSyncExternalStore } from 'react';
import { dialogStore } from './dialog-store';

export function useDialog() {
  return useSyncExternalStore(dialogStore.subscribe, dialogStore.current);
}
