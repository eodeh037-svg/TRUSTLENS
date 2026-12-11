import { onAuthStateChanged, type User } from 'firebase/auth';
import { useEffect } from 'react';

import { auth } from '@/src/services/firebase/firebase.config';

import { selectAuthStatus, selectAuthUser, useAuthStore } from '../store/auth.store';
import type { AuthStatus, AuthUser } from '../types';

function toAuthUser(user: User): AuthUser {
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
  };
}

/**
 * Subscribes to Firebase Authentication and mirrors the result into the
 * Zustand auth store. Mount this once in the root layout.
 */
export function useAuthListener(): void {
  const setUser = useAuthStore((state) => state.setUser);
  const setStatus = useAuthStore((state) => state.setStatus);
  const setError = useAuthStore((state) => state.setError);

  useEffect(() => {
    setStatus('loading');

    const unsubscribe = onAuthStateChanged(
      auth,
      (firebaseUser) => {
        setUser(firebaseUser ? toAuthUser(firebaseUser) : null);
        setStatus(firebaseUser ? 'authenticated' : 'unauthenticated');
        setError(null);
      },
      (error) => {
        setUser(null);
        setError(error.message);
        setStatus('unauthenticated');
      }
    );

    return unsubscribe;
  }, [setError, setStatus, setUser]);
}

export interface AuthSnapshot {
  user: AuthUser | null;
  status: AuthStatus;
  isInitializing: boolean;
  isAuthenticated: boolean;
}

export function useAuth(): AuthSnapshot {
  const user = useAuthStore(selectAuthUser);
  const status = useAuthStore(selectAuthStatus);

  return {
    user,
    status,
    isInitializing: status === 'idle' || status === 'loading',
    isAuthenticated: status === 'authenticated',
  };
}
