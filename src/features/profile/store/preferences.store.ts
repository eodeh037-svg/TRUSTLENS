import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type ThemePreference = 'system' | 'light' | 'dark';

interface PreferencesState {
  theme: ThemePreference;
  notificationsEnabled: boolean;
  setTheme: (theme: ThemePreference) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  reset: () => void;
}

const initialState = {
  theme: 'system' as ThemePreference,
  notificationsEnabled: true,
};

/**
 * Device-local preferences are the only state persisted on the client.
 * User and investigation data stay in Firebase.
 */
export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      ...initialState,
      setTheme: (theme) => set({ theme }),
      setNotificationsEnabled: (notificationsEnabled) => set({ notificationsEnabled }),
      reset: () => set(initialState),
    }),
    {
      name: 'trustlens-preferences',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        theme: state.theme,
        notificationsEnabled: state.notificationsEnabled,
      }),
    }
  )
);

export const selectThemePreference = (state: PreferencesState) => state.theme;
export const selectNotificationsEnabled = (state: PreferencesState) => state.notificationsEnabled;
