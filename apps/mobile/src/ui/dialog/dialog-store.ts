export interface DialogButton {
  text: string;
  style?: 'default' | 'cancel' | 'destructive';
  onPress?: () => void;
}

export interface Dialog {
  title: string;
  message?: string;
  buttons: DialogButton[];
}

let current: Dialog | null = null;
const listeners = new Set<() => void>();

function set(next: Dialog | null) {
  current = next;
  listeners.forEach((listener) => listener());
}

export const dialogStore = {
  current: () => current,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  dismiss: () => set(null),
  press(index: number) {
    const button = current?.buttons[index];
    set(null);
    button?.onPress?.();
  },
};

export function showDialog(title: string, message?: string, buttons: DialogButton[] = [{ text: 'OK' }]): void {
  set({ title, message, buttons });
}
