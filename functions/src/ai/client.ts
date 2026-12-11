import { defineSecret } from 'firebase-functions/params';

/**
 * Server-side only. The hosted AI API key lives in Cloud Functions secrets and
 * must never be exposed through EXPO_PUBLIC_* variables or the mobile bundle.
 */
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
  // Placeholder: call the hosted AI provider here from the server only.
  // Inside a function that declares `aiApiKey`, read the value with
  // `aiApiKey.value()` and send it in the provider request headers.
  throw new Error('AI analysis client is not implemented yet.');
}
