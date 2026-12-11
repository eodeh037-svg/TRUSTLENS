import { z } from 'zod';

export const textScanInputSchema = z.object({
  mode: z.literal('text'),
  content: z.string().trim().min(10).max(20_000),
});

export const imageScanInputSchema = z.object({
  mode: z.literal('image'),
  uri: z.string().min(1),
  mimeType: z.string().optional(),
});

export const urlScanInputSchema = z.object({
  mode: z.literal('url'),
  url: z.url(),
});

export const scanInputSchema = z.discriminatedUnion('mode', [
  textScanInputSchema,
  imageScanInputSchema,
  urlScanInputSchema,
]);

export type ScanInputPayload = z.infer<typeof scanInputSchema>;
