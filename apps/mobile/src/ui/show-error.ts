import { Alert } from 'react-native';

export function showError(error: unknown): void {
  Alert.alert('Something went wrong', error instanceof Error ? error.message : String(error));
}
