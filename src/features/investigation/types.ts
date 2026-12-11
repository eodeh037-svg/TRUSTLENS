import type { RiskLevel, ScanMode } from '@/src/types';

export type InvestigationStatus = 'queued' | 'processing' | 'complete' | 'failed';

export interface Investigation {
  id: string;
  userId: string;
  mode: ScanMode;
  inputPreview: string;
  status: InvestigationStatus;
  riskLevel: RiskLevel | null;
  riskScore: number | null;
  summary: string | null;
  createdAt: string;
  updatedAt: string;
}
