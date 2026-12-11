import { Platform } from 'react-native';
import type { RecognitionResult } from 'expo-mlkit-ocr';

export async function extractTextFromImage(uri: string): Promise<RecognitionResult> {
  if (Platform.OS !== 'android') {
    throw new Error('OCR is currently available on Android only.');
  }

  if (!uri.trim()) {
    throw new Error('An image URI is required.');
  }

  try {
    // Load the native module only when OCR is requested.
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
