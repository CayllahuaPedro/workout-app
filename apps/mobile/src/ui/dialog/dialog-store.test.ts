import { beforeEach, describe, expect, it, vi } from 'vitest';
import { dialogStore, showDialog } from './dialog-store';

describe('dialog store', () => {
  beforeEach(() => dialogStore.dismiss());

  it('shows a dialog with an OK button by default', () => {
    showDialog('Saved');
    expect(dialogStore.current()).toMatchObject({ title: 'Saved', message: undefined, buttons: [{ text: 'OK' }] });
  });

  it('closes the dialog before running the pressed button action', () => {
    const onPress = vi.fn(() => expect(dialogStore.current()).toBeNull());
    showDialog('Delete?', 'Gone forever', [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress }]);

    dialogStore.press(1);

    expect(onPress).toHaveBeenCalledOnce();
    expect(dialogStore.current()).toBeNull();
  });

  it('notifies subscribers when the dialog changes', () => {
    const listener = vi.fn();
    const unsubscribe = dialogStore.subscribe(listener);
    showDialog('Hi');
    dialogStore.dismiss();
    unsubscribe();
    showDialog('Again');
    expect(listener).toHaveBeenCalledTimes(2);
  });
});
