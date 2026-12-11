export type SignalCategory =
  | 'urgency'
  | 'impersonation'
  | 'financial'
  | 'credentials'
  | 'social_engineering'
  | 'suspicious_offer';

export interface DetectionRule {
  id: string;
  category: SignalCategory;
  description: string;
  severity: 1 | 2 | 3 | 4 | 5;
  patterns: RegExp[];
}

export interface DetectionSignal {
  ruleId: string;
  category: SignalCategory;
  description: string;
  severity: number;
  evidence: string[];
}

export const textRules: DetectionRule[] = [
  {
    id: 'urgent-action',
    category: 'urgency',
    description: 'Uses pressure or urgency to force immediate action.',
    severity: 3,
    patterns: [
      /\bact immediately\b/i,
      /\bwithin \d+ hours?\b/i,
      /\bimmediately\b/i,
      /\burgent(?:ly)?\b/i,
      /\blast warning\b/i,
      /\baccount.{0,30}(?:suspend|terminat|block)/i,
    ],
  },
  {
    id: 'credential-request',
    category: 'credentials',
    description: 'Requests sensitive login or authentication information.',
    severity: 5,
    patterns: [
      /\bpassword\b/i,
      /\bone[- ]time password\b/i,
      /\bverification code\b/i,
      /\bOTP\b/i,
      /\bPIN\b/i,
      /\blogin credentials\b/i,
    ],
  },
  {
    id: 'financial-request',
    category: 'financial',
    description: 'Requests money, payment, or financial transfers.',
    severity: 4,
    patterns: [
      /\bsend money\b/i,
      /\bwire transfer\b/i,
      /\bpay(?:ment)? required\b/i,
      /\bprocessing fee\b/i,
      /\bclaim fee\b/i,
      /\bwallet address\b/i,
      /\bpayment.{0,30}(?:urgent|required|immediate)/i,
    ],
  },
  {
    id: 'impersonation',
    category: 'impersonation',
    description: 'May be impersonating a trusted organization or authority.',
    severity: 3,
    patterns: [
      /\bbank security department\b/i,
      /\bgovernment agency\b/i,
      /\baccount verification team\b/i,
      /\bcustomer support team\b/i,
      /\bofficial support\b/i,
    ],
  },
  {
    id: 'social-engineering',
    category: 'social_engineering',
    description: 'Uses manipulation or secrecy to influence the recipient.',
    severity: 3,
    patterns: [
      /\bdo not tell anyone\b/i,
      /\bkeep this confidential\b/i,
      /\bdo not share this message\b/i,
      /\bact before anyone else\b/i,
      /\btrust me\b/i,
    ],
  },
  {
    id: 'suspicious-offer',
    category: 'suspicious_offer',
    description: 'Promises unusually attractive rewards or guaranteed returns.',
    severity: 3,
    patterns: [
      /\bguaranteed (?:profit|returns|income)\b/i,
      /\bdouble your money\b/i,
      /\b100% guaranteed\b/i,
      /\bfree money\b/i,
      /\bno experience required.{0,40}(?:salary|income|earn)/i,
    ],
  },
];

export function applyTextRules(text: string): DetectionSignal[] {
  const signals: DetectionSignal[] = [];

  for (const rule of textRules) {
    const evidence = rule.patterns
      .filter((pattern) => pattern.test(text))
      .map((pattern) => {
        const match = text.match(pattern);
        return match?.[0] ?? '';
      })
      .filter(Boolean);

    if (evidence.length > 0) {
      signals.push({
        ruleId: rule.id,
        category: rule.category,
        description: rule.description,
        severity: rule.severity,
        evidence: [...new Set(evidence)],
      });
    }
  }

  return signals;
}
