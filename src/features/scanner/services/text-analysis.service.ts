import { auth } from '@/src/services/firebase/firebase.config';
import type { AnalyzeTextResponse } from '../types';

const API_URL = 'https://trustlens-api.eodeh037.workers.dev/';

export async function analyzeText(text: string): Promise<AnalyzeTextResponse> {
  const user = auth.currentUser;

  if (!user) {
    throw new Error('Please sign in before analyzing text.');
  }

  const idToken = await user.getIdToken();

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ text }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Text analysis failed.');
  }

  return data as AnalyzeTextResponse;
}
