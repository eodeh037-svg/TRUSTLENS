import { Platform } from 'react-native';
import type { RecognitionResult } from 'expo-mlkit-ocr';

import type { SelectedImage } from '../types';

export interface ImageOcrSection {
  index: number;
  image: SelectedImage;
  text: string;
  success: boolean;
  error?: string;
}

export interface MultiImageOcrResult {
  combinedText: string;
  sections: ImageOcrSection[];
  succeededCount: number;
  failedCount: number;
}

export async function extractTextFromImage(uri: string): Promise<RecognitionResult> {
  if (Platform.OS !== 'android') {
    throw new Error('OCR is currently available on Android only.');
  }

  if (!uri.trim()) {
    throw new Error('An image URI is required.');
  }

  try {
    const ocr = await import('expo-mlkit-ocr');

    if (!ocr.isSupported()) {
      throw new Error('OCR is not supported on this device.');
    }

    const result = await ocr.recognizeText(uri);

    if (!result.text.trim()) {
      throw new Error('No readable text was found in this image.');
    }

    return result;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }

    throw new Error('Image text extraction failed.');
  }
}

export async function extractTextFromImages(
  images: SelectedImage[],
  onProgress?: (current: number, total: number) => void
): Promise<MultiImageOcrResult> {
  if (images.length === 0) {
    throw new Error('Select at least one screenshot to extract text.');
  }

  if (Platform.OS !== 'android') {
    throw new Error('OCR is currently available on Android only.');
  }

  const sections: ImageOcrSection[] = [];

  for (let position = 0; position < images.length; position += 1) {
    const image = images[position];

    onProgress?.(position + 1, images.length);

    try {
      const result = await extractTextFromImage(image.uri);

      sections.push({
        index: position + 1,
        image,
        text: result.text.trim(),
        success: true,
      });
    } catch (error) {
      sections.push({
        index: position + 1,
        image,
        text: '',
        success: false,
        error: error instanceof Error ? error.message : 'Text extraction failed.',
      });
    }
  }

  const successfulSections = sections.filter((section) => section.success);
  const combinedText =
    sections.length === 1 && successfulSections.length === 1
      ? successfulSections[0].text
      : successfulSections
          .map((section) => `SCREENSHOT ${section.index}:\n${section.text}`)
          .join('\n\n');

  return {
    combinedText,
    sections,
    succeededCount: successfulSections.length,
    failedCount: sections.length - successfulSections.length,
  };
}
