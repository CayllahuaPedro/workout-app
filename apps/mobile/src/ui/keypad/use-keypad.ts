import { createContext, useContext, useSyncExternalStore } from 'react';
import { keypadStore } from './keypad-store';

export function useKeypadKind() {
  return useSyncExternalStore(keypadStore.subscribe, keypadStore.activeKind);
}

export const KeypadRevealContext = createContext<(fieldBottom: number) => void>(() => {});

export function useKeypadReveal() {
  return useContext(KeypadRevealContext);
}
