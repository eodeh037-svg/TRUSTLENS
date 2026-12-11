export const typography = {
  title: 'text-2xl font-bold',
  subtitle: 'text-lg font-semibold',
  body: 'text-base',
  caption: 'text-sm text-slate-500',
} as const;

export type TypographyToken = keyof typeof typography;
