import type { RiskLevel, ScanMode } from '@/src/types';

export type ScanStatus = 'idle' | 'scanning' | 'complete' | 'error';

export interface TextScanInput {
  mode: 'text';
  content: string;
}

export interface ImageScanInput {
  mode: 'image';
  uri: string;
  mimeType?: string;
  images?: SelectedImage[];
}

export interface SelectedImage {
  id: string;
  uri: string;
  mimeType?: string;
  fileName?: string | null;
}

export interface UrlScanInput {
  mode: 'url';
  url: string;
}

export type ScanInput = TextScanInput | ImageScanInput | UrlScanInput;

export interface ScanResult {
  id: string;
  mode: ScanMode;
  riskLevel: RiskLevel;
  riskScore: number;
  summary: string;
  createdAt: string;
}

export type SignalCategory =
  | 'urgency'
  | 'impersonation'
  | 'financial'
  | 'credentials'
  | 'social_engineering'
  | 'suspicious_offer';

export interface DetectionSignal {
  ruleId: string;
  category: SignalCategory;
  description: string;
  severity: number;
  evidence: string[];
}

export interface AnalyzeTextResponse {
  success: boolean;
  mode: 'text';
  result: {
    score: number;
    level: RiskLevel;
    signalsCount: number;
    highestSeverity: number;
    signals: DetectionSignal[];
    summary: string;
    recommendation: string;
  };
  analyzedAt: string;
}
