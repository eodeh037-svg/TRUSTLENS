import { create } from 'zustand';

import type { Investigation } from '../types';

interface InvestigationState {
  active: Investigation | null;
  setActive: (investigation: Investigation | null) => void;
  updateActive: (patch: Partial<Investigation>) => void;
  clear: () => void;
}

/**
 * Holds the investigation currently open in the UI. Firestore remains the
 * source of truth; this store is a cache for rendering.
 */
export const useInvestigationStore = create<InvestigationState>((set) => ({
  active: null,
  setActive: (active) => set({ active }),
  updateActive: (patch) =>
    set((state) => ({
      active: state.active ? { ...state.active, ...patch } : null,
    })),
  clear: () => set({ active: null }),
}));

export const selectActiveInvestigation = (state: InvestigationState) => state.active;
