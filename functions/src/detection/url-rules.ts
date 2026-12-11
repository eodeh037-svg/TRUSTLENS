import type { DetectionSignal } from './text-rules';

interface UrlRule {
  id: string;
  description: string;
  severity: number;
}

const shortenerDomains = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'is.gd',
  'cutt.ly',
  'shorturl.at',
  'rb.gy',
]);

const trustedBrandDomains: Record<string, string[]> = {
  paypal: ['paypal.com'],
  google: ['google.com'],
  microsoft: ['microsoft.com', 'live.com'],
  amazon: ['amazon.com'],
  apple: ['apple.com'],
  facebook: ['facebook.com'],
  instagram: ['instagram.com'],
  netflix: ['netflix.com'],
};

function extractHostname(url: string): string | null {
  try {
    const normalized = /^[a-z][a-z\d+.-]*:\/\//i.test(url) ? url : `https://${url}`;

    return new URL(normalized).hostname.toLowerCase();
  } catch {
    return null;
  }
}

function isIpAddress(hostname: string): boolean {
  const ipv4 = /^(?:\d{1,3}\.){3}\d{1,3}$/;

  return ipv4.test(hostname);
}

function isSubdomain(hostname: string, domain: string): boolean {
  return hostname.endsWith(`.${domain}`);
}

export const urlRules: UrlRule[] = [
  {
    id: 'ip-address-host',
    description: 'The URL uses an IP address instead of a recognizable domain.',
    severity: 4,
  },
  {
    id: 'url-shortener',
    description: 'The URL uses a shortening service that hides its destination.',
    severity: 2,
  },
  {
    id: 'userinfo-trick',
    description: 'The URL contains user information before its actual hostname.',
    severity: 4,
  },
  {
    id: 'suspicious-scheme',
    description: 'The URL uses a non-standard or potentially unsafe scheme.',
    severity: 5,
  },
  {
    id: 'brand-lookalike',
    description: 'The hostname may imitate a recognized brand domain.',
    severity: 5,
  },
];

export function applyUrlRules(url: string): DetectionSignal[] {
  const signals: DetectionSignal[] = [];

  let parsedUrl: URL;

  try {
    const normalized = /^[a-z][a-z\d+.-]*:\/\//i.test(url) ? url : `https://${url}`;

    parsedUrl = new URL(normalized);
  } catch {
    return signals;
  }

  const hostname = extractHostname(url);

  if (!hostname) return signals;

  const addSignal = (ruleId: string, description: string, severity: number, evidence: string[]) => {
    signals.push({
      ruleId,
      category: 'social_engineering',
      description,
      severity,
      evidence,
    });
  };

  if (isIpAddress(hostname)) {
    addSignal(
      'ip-address-host',
      'The URL uses an IP address instead of a recognizable domain.',
      4,
      [hostname]
    );
  }

  if (shortenerDomains.has(hostname)) {
    addSignal('url-shortener', 'The URL uses a shortening service that hides its destination.', 2, [
      hostname,
    ]);
  }

  if (parsedUrl.username || parsedUrl.password) {
    addSignal(
      'userinfo-trick',
      'The URL contains user information before its actual hostname.',
      4,
      [url]
    );
  }

  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    addSignal('suspicious-scheme', 'The URL uses a non-standard or potentially unsafe scheme.', 5, [
      parsedUrl.protocol,
    ]);
  }

  for (const [brand, domains] of Object.entries(trustedBrandDomains)) {
    const resemblesBrand = hostname.includes(brand);

    const belongsToBrand = domains.some(
      (domain) => hostname === domain || isSubdomain(hostname, domain)
    );

    if (resemblesBrand && !belongsToBrand) {
      addSignal(
        'brand-lookalike',
        `The hostname contains "${brand}" but does not belong to its recognized domain.`,
        5,
        [hostname]
      );
    }
  }

  return signals;
}
