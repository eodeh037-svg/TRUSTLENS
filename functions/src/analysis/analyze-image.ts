import { HttpsError, onCall } from 'firebase-functions/v2/https';

import { aiApiKey } from '../ai/client';

export const analyzeImage = onCall({ secrets: [aiApiKey] }, async () => {
  throw new HttpsError('unimplemented', 'Image analysis is not implemented yet.');
});
