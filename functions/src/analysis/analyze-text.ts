import { HttpsError, onCall } from 'firebase-functions/v2/https';

import { applyTextRules } from '../detection/text-rules';
import { calculateRiskScore } from '../detection/risk-scoring';

interface AnalyzeTextRequest {
  text: string;
}

export const analyzeText = onCall(
  {
    enforceAppCheck: true,
  },
  async (request) => {
    // Require an authenticated user.
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'You must sign in before analyzing content.');
    }

    const data = request.data as AnalyzeTextRequest;

    if (!data || typeof data.text !== 'string' || data.text.trim().length === 0) {
      throw new HttpsError('invalid-argument', 'Please provide text to analyze.');
    }

    const text = data.text.trim();

    if (text.length > 10000) {
      throw new HttpsError('invalid-argument', 'Text cannot exceed 10,000 characters.');
    }

    // Run the detection engine.
    const signals = applyTextRules(text);

    // Calculate the overall risk.
    const risk = calculateRiskScore(signals);

    return {
      success: true,
      mode: 'text',
      result: {
        score: risk.score,
        level: risk.level,
        signalsCount: risk.signalsCount,
        highestSeverity: risk.highestSeverity,
        signals,
        summary:
          signals.length > 0
            ? `Detected ${signals.length} suspicious indicator(s). Review the evidence before taking action.`
            : 'No suspicious indicators were detected by the current ruleset. This does not guarantee that the message is safe.',
        recommendation:
          risk.score >= 75
            ? 'Do not interact with the sender or share sensitive information until independently verified.'
            : risk.score >= 50
              ? 'Exercise caution and independently verify the sender before taking action.'
              : risk.score >= 25
                ? 'Review the message carefully before responding.'
                : 'No significant warning indicators were detected. Continue to exercise normal caution.',
      },
      analyzedAt: new Date().toISOString(),
    };
  }
);
