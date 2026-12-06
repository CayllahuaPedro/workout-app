import { showDialog } from './dialog/dialog-store';

export function showError(error: unknown): void {
  showDialog('Something went wrong', error instanceof Error ? error.message : String(error));
}
