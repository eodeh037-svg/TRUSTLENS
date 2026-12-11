import { getFunctions, httpsCallable } from 'firebase/functions';
import type { HttpsCallableResult } from 'firebase/functions';

import { firebaseApp } from '@/src/services/firebase/app';

export const functions = getFunctions(firebaseApp);

/**
 * Thin typed wrapper around Firebase callable functions. Hosted AI calls are
 * only made from Cloud Functions; no provider key is shipped to the client.
 */
export async function callFunction<TRequest, TResponse>(
  name: string,
  payload: TRequest
): Promise<TResponse> {
  const callable = httpsCallable<TRequest, TResponse>(functions, name);
  const result: HttpsCallableResult<TResponse> = await callable(payload);
  return result.data;
}
