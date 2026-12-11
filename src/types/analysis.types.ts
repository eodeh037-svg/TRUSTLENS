export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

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
