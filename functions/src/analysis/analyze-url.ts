import { HttpsError, onCall } from 'firebase-functions/v2/https';

import { applyUrlRules } from '../detection/url-rules';
import { calculateRiskScore } from '../detection/risk-scoring';

interface AnalyzeUrlRequest {
  url: string;
}

export const analyzeUrl = onCall(
  {
    enforceAppCheck: true,
  },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'You must sign in before analyzing a URL.');
    }

    const data = request.data as AnalyzeUrlRequest;

    if (!data || typeof data.url !== 'string' || data.url.trim().length === 0) {
      throw new HttpsError('invalid-argument', 'Please provide a URL to analyze.');
    }

    const input = data.url.trim();

    if (input.length > 2048) {
      throw new HttpsError('invalid-argument', 'The URL cannot exceed 2,048 characters.');
    }

    // Normalize URLs without an explicitly supplied scheme.
    const normalizedUrl = /^[a-z][a-z\d+.-]*:\/\//i.test(input) ? input : `https://${input}`;

    let parsedUrl: URL;

    try {
      parsedUrl = new URL(normalizedUrl);
    } catch {
      throw new HttpsError('invalid-argument', 'Please provide a valid URL.');
    }

    if (!['http:', 'https:'].includes(parsedUrl.protocol) || !parsedUrl.hostname) {
      throw new HttpsError('invalid-argument', 'Only valid HTTP and HTTPS URLs are supported.');
    }

    // Run URL detection.
    const signals = applyUrlRules(normalizedUrl);

    // Calculate risk.
    const risk = calculateRiskScore(signals);

    return {
      success: true,
      mode: 'url',
      result: {
        score: risk.score,
        level: risk.level,
        signalsCount: risk.signalsCount,
        highestSeverity: risk.highestSeverity,
        signals,
        summary:
          signals.length > 0
            ? `Detected ${signals.length} suspicious URL indicator(s). Review the evidence before visiting this website.`
            : 'No suspicious URL indicators were detected by the current ruleset. This does not guarantee that the website is safe.',
        recommendation:
          risk.score >= 75
            ? 'Avoid visiting this URL until its legitimacy has been independently verified.'
            : risk.score >= 50
              ? 'Do not enter credentials or payment information until you verify the destination.'
              : risk.score >= 25
                ? 'Review the URL carefully and verify the website independently.'
                : 'No significant URL warning indicators were detected. Continue to exercise normal caution.',
      },
      analyzedAt: new Date().toISOString(),
    };
  }
);
