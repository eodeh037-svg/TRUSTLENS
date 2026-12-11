export const SYSTEM_PROMPT = `You are a trust and safety analyst. Assess the submitted content for credibility, manipulation, and fraud indicators. Return a structured risk assessment.`;

export function buildTextPrompt(content: string): string {
  return `${SYSTEM_PROMPT}\n\nAnalyze the following text:\n\n${content}`;
}

export function buildUrlPrompt(url: string): string {
  return `${SYSTEM_PROMPT}\n\nAnalyze the following URL and describe its risk indicators:\n\n${url}`;
}
