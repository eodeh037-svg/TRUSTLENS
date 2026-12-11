import type { DetectionSignal } from './text-rules';

export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

export interface RiskScore {
  score: number;
  level: RiskLevel;
  signalsCount: number;
  highestSeverity: number;
}

const severityWeights: Record<number, number> = {
  1: 5,
  2: 10,
  3: 15,
  4: 22,
  5: 30,
};

function getRiskLevel(score: number): RiskLevel {
  if (score >= 75) return 'critical';
  if (score >= 50) return 'high';
  if (score >= 25) return 'medium';
  return 'low';
}

export function calculateRiskScore(signals: DetectionSignal[]): RiskScore {
  if (signals.length === 0) {
    return {
      score: 0,
      level: 'low',
      signalsCount: 0,
      highestSeverity: 0,
    };
  }

  // Only count the highest-scoring instance of each rule.
  const uniqueSignals = new Map<string, DetectionSignal>();

  for (const signal of signals) {
    const existing = uniqueSignals.get(signal.ruleId);

    if (!existing || signal.severity > existing.severity) {
      uniqueSignals.set(signal.ruleId, signal);
    }
  }

  const score = [...uniqueSignals.values()].reduce((total, signal) => {
    const weight = severityWeights[signal.severity] ?? 0;
    return total + weight;
  }, 0);

  const normalizedScore = Math.min(score, 100);

  const highestSeverity = Math.max(...[...uniqueSignals.values()].map((signal) => signal.severity));

  return {
    score: normalizedScore,
    level: getRiskLevel(normalizedScore),
    signalsCount: uniqueSignals.size,
    highestSeverity,
  };
}
