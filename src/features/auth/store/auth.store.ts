import { create } from 'zustand';

import type { AuthStatus, AuthUser } from '../types';

interface AuthState {
  user: AuthUser | null;
  status: AuthStatus;
  error: string | null;
  setUser: (user: AuthUser | null) => void;
  setStatus: (status: AuthStatus) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialState = {
  user: null,
  status: 'idle' as AuthStatus,
  error: null,
};

/**
 * Auth is not persisted here. Firebase Authentication remains the source of
 * truth for the signed-in user.
 */
export const useAuthStore = create<AuthState>((set) => ({
  ...initialState,
  setUser: (user) => set({ user }),
  setStatus: (status) => set({ status }),
  setError: (error) => set({ error }),
  reset: () => set(initialState),
}));

export const selectAuthUser = (state: AuthState) => state.user;
export const selectAuthStatus = (state: AuthState) => state.status;
