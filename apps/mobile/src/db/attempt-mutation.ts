import { showError } from '../ui/show-error';
import type { RepoContext } from './context';
import { mutate } from './db-changes';

export function attemptMutation<T>(action: (ctx: RepoContext) => T): T | undefined {
  try {
    return mutate(action);
  } catch (error) {
    showError(error);
    return undefined;
  }
}
