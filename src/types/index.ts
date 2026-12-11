export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error';

export type ScanMode = 'text' | 'image' | 'url';

export type Nullable<T> = T | null;

export interface Timestamped {
  createdAt: string;
  updatedAt: string;
}
