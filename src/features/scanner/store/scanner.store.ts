import { create } from 'zustand';

import type { ScanInput, ScanResult, ScanStatus } from '../types';

interface ScannerState {
  status: ScanStatus;
  input: ScanInput | null;
  result: ScanResult | null;
  error: string | null;
  setInput: (input: ScanInput | null) => void;
  setStatus: (status: ScanStatus) => void;
  setResult: (result: ScanResult | null) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialState = {
  status: 'idle' as ScanStatus,
  input: null,
  result: null,
  error: null,
};

/**
 * In-progress scan state only. Completed scans are persisted by Firebase.
 */
export const useScannerStore = create<ScannerState>((set) => ({
  ...initialState,
  setInput: (input) => set({ input }),
  setStatus: (status) => set({ status }),
  setResult: (result) => set({ result }),
  setError: (error) => set({ error }),
  reset: () => set(initialState),
}));

export const selectScanStatus = (state: ScannerState) => state.status;
export const selectScanResult = (state: ScannerState) => state.result;
