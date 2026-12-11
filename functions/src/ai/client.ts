import { defineSecret } from 'firebase-functions/params';

export const aiApiKey = defineSecret('AI_API_KEY');

export interface AiAnalysisRequest {
  mode: 'text' | 'image' | 'url';
  content: string;
}

export interface AiAnalysisResponse {
  score: number;
  level: 'low' | 'medium' | 'high' | 'critical';
  summary: string;
  signals: string[];
}

export async function requestAiAnalysis(_request: AiAnalysisRequest): Promise<AiAnalysisResponse> {
  throw new Error('AI analysis client is not implemented yet.');
}
