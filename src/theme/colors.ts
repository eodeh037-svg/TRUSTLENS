export const colors = {
  primary: '#4f46e5',
  primaryMuted: '#e0e7ff',
  background: '#ffffff',
  surface: '#f8fafc',
  text: '#0f172a',
  textMuted: '#64748b',
  border: '#e2e8f0',
  muted: '#94a3b8',
  success: '#16a34a',
  warning: '#d97706',
  danger: '#dc2626',
} as const;

export type AppColor = keyof typeof colors;
