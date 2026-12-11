import type { Persistence } from 'firebase/auth';

/**
 * Firebase ships React Native persistence in its react-native conditional
 * export, but the package's `types` condition resolves to the web types.
 * This augmentation fills the gap until upstream types expose it directly.
 */
declare module 'firebase/auth' {
  export interface ReactNativeAsyncStorage {
    getItem(key: string): Promise<string | null>;
    setItem(key: string, value: string): Promise<void>;
    removeItem(key: string): Promise<void>;
  }

  export function getReactNativePersistence(storage: ReactNativeAsyncStorage): Persistence;
}
