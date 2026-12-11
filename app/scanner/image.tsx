import { useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackButton } from '@/src/components/navigation';
import { ImagePickerCard } from '@/src/features/scanner/components/ImagePickerCard';
import { extractTextFromImages } from '@/src/features/scanner/services/image-ocr.service';
import { analyzeText } from '@/src/features/scanner/services/text-analysis.service';
import { useScannerStore } from '@/src/features/scanner/store/scanner.store';
import { auth } from '@/src/services/firebase/firebase.config';
import { saveInvestigation } from '@/src/services/firebase/firestore.service';

import type { ImageOcrSection } from '@/src/features/scanner/services/image-ocr.service';
import type { SelectedImage } from '@/src/features/scanner/types';
import type { AnalyzeTextResponse, RiskLevel } from '@/src/types/analysis.types.js';

const COLORS = {
  background: '#0B0B2F',
  card: '#15153D',
  input: '#101033',
  primary: '#6C4DFF',
  cyan: '#22D3EE',
  text: '#FFFFFF',
  secondary: '#A5A5C7',
  muted: '#77779E',
  border: '#393979',
  success: '#22C55E',
  warning: '#EAB308',
  orange: '#F97316',
  danger: '#EF4444',
};

const riskColors: Record<RiskLevel, string> = {
  low: COLORS.success,
  medium: COLORS.warning,
  high: COLORS.orange,
  critical: COLORS.danger,
};

function SectionLabel({ children }: { children: string }) {
  return <Text className="mb-3 text-base font-bold text-white">{children}</Text>;
}

function ErrorCard({ title, message }: { title: string; message: string }) {
  return (
    <View
      className="mb-5 rounded-2xl border p-4"
      style={{
        backgroundColor: '#2A1428',
        borderColor: '#713044',
      }}>
      <Text className="font-bold" style={{ color: '#FCA5A5' }}>
        {title}
      </Text>

      <Text className="mt-2 text-sm leading-6" style={{ color: '#FECACA' }}>
        {message}
      </Text>
    </View>
  );
}

function WarningCard({ title, message }: { title: string; message: string }) {
  return (
    <View
      className="mb-5 rounded-2xl border p-4"
      style={{
        backgroundColor: '#2A2410',
        borderColor: '#7A5B12',
      }}>
      <Text className="font-bold" style={{ color: '#FDE68A' }}>
        {title}
      </Text>

      <Text className="mt-2 text-sm leading-6" style={{ color: '#FDE68A' }}>
        {message}
      </Text>
    </View>
  );
}

export default function ImageScannerScreen() {
  const setInput = useScannerStore((state) => state.setInput);
  const setStatus = useScannerStore((state) => state.setStatus);
  const setResult = useScannerStore((state) => state.setResult);
  const setError = useScannerStore((state) => state.setError);

  const [selectedImages, setSelectedImages] = useState<SelectedImage[]>(() => {
    const storedInput = useScannerStore.getState().input;

    if (storedInput?.mode !== 'image') return [];

    if (storedInput.images?.length) return storedInput.images;

    return [
      {
        id: storedInput.uri,
        uri: storedInput.uri,
        mimeType: storedInput.mimeType,
      },
    ];
  });

  const isExtractingRef = useRef(false);
  const isAnalyzingRef = useRef(false);

  const [isExtracting, setIsExtracting] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [ocrProgress, setOcrProgress] = useState<{ current: number; total: number } | null>(null);
  const [ocrSections, setOcrSections] = useState<ImageOcrSection[]>([]);
  const [extractedText, setExtractedText] = useState('');
  const [ocrError, setOcrError] = useState('');
  const [ocrNotice, setOcrNotice] = useState('');
  const [analysisError, setAnalysisError] = useState('');
  const [saveStatus, setSaveStatus] = useState('');
  const [analysis, setAnalysis] = useState<AnalyzeTextResponse | null>(null);

  const isProcessing = isExtracting || isAnalyzing;
  const readableCount = ocrSections.filter((section) => section.success).length;
  const hasSkippedScreenshots = ocrSections.some((section) => !section.success);

  const resetScanState = () => {
    setResult(null);
    setError(null);
    setStatus('idle');
    setExtractedText('');
    setOcrError('');
    setOcrNotice('');
    setOcrSections([]);
    setOcrProgress(null);
    setAnalysisError('');
    setSaveStatus('');
    setAnalysis(null);
  };

  const handleImagesChange = (nextImages: SelectedImage[]) => {
    setSelectedImages(nextImages);

    const firstImage = nextImages[0];

    setInput(
      firstImage
        ? {
            mode: 'image',
            uri: firstImage.uri,
            mimeType: firstImage.mimeType,
            images: nextImages,
          }
        : null
    );

    resetScanState();
  };

  const handleExtractText = async () => {
    if (selectedImages.length === 0 || isExtractingRef.current || isAnalyzingRef.current) return;

    isExtractingRef.current = true;
    setIsExtracting(true);
    setOcrError('');
    setOcrNotice('');
    setOcrSections([]);
    setAnalysisError('');
    setSaveStatus('');
    setExtractedText('');
    setAnalysis(null);
    setResult(null);
    setError(null);
    setStatus('idle');
    setOcrProgress({ current: 1, total: selectedImages.length });

    try {
      const result = await extractTextFromImages(selectedImages, (current, total) => {
        setOcrProgress({ current, total });
      });

      setOcrSections(result.sections);

      if (result.succeededCount === 0) {
        const failureDetails = result.sections
          .filter((section) => !section.success)
          .map(
            (section) =>
              `Screenshot ${section.index}: ${section.error ?? 'Text extraction failed.'}`
          )
          .join('\n');

        setOcrError(
          `None of the selected screenshots could be read.\n\n${failureDetails}\n\nRemove the unreadable screenshots or try clearer images.`
        );
        return;
      }

      setExtractedText(result.combinedText);

      if (result.failedCount > 0) {
        const failedNumbers = result.sections
          .filter((section) => !section.success)
          .map((section) => section.index)
          .join(', ');
        const plural = result.failedCount > 1;

        setOcrNotice(
          `Screenshot${plural ? 's' : ''} ${failedNumbers} could not be read and ${
            plural ? 'were' : 'was'
          } skipped. Only ${result.succeededCount} of ${
            result.sections.length
          } screenshots will be analyzed. Remove or replace the skipped screenshot${
            plural ? 's' : ''
          } and extract again to include ${plural ? 'them' : 'it'}.`
        );
      }
    } catch (error) {
      setOcrError(
        error instanceof Error ? error.message : 'Something went wrong while extracting text.'
      );
    } finally {
      isExtractingRef.current = false;
      setIsExtracting(false);
      setOcrProgress(null);
    }
  };

  const handleAnalyze = async () => {
    if (isAnalyzingRef.current || isExtractingRef.current) return;

    const text = extractedText.trim();

    if (!text) {
      setAnalysisError('There is no extracted text to analyze.');
      return;
    }

    if (text.length > 10000) {
      setAnalysisError('Text cannot exceed 10,000 characters.');
      return;
    }

    try {
      isAnalyzingRef.current = true;
      setIsAnalyzing(true);
      setAnalysisError('');
      setSaveStatus('');
      setAnalysis(null);
      setStatus('scanning');

      const response = await analyzeText(text);

      setAnalysis(response);
      setStatus('complete');

      try {
        const user = auth.currentUser;

        if (!user) {
          throw new Error('You must be signed in to save this investigation.');
        }

        await saveInvestigation(user.uid, {
          title: `Image investigation: ${text.replace(/\s+/g, ' ').slice(0, 40)}`,
          inputType: 'image',
          extractedText: text,
          riskScore: response.result.score,
          riskLevel: response.result.level,
          summary: response.result.summary,
          signals: response.result.signals,
          recommendations: [response.result.recommendation],
        });

        setSaveStatus('Investigation saved successfully.');
      } catch (saveError) {
        console.error('Failed to save image investigation:', saveError);

        setSaveStatus(
          saveError instanceof Error
            ? `Analysis complete, but saving failed: ${saveError.message}`
            : 'Analysis complete, but saving failed.'
        );
      }
    } catch (error) {
      setStatus('error');

      setAnalysisError(
        error instanceof Error ? error.message : 'Something went wrong during image analysis.'
      );
    } finally {
      isAnalyzingRef.current = false;
      setIsAnalyzing(false);
    }
  };

  const handleAnalyzeAnother = () => {
    resetScanState();
  };

  const riskColor = analysis ? riskColors[analysis.result.level] : COLORS.secondary;
  const canExtract = selectedImages.length > 0 && !isProcessing;

  return (
    <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: COLORS.background }}>
      <ScrollView
        className="flex-1"
        style={{ backgroundColor: COLORS.background }}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 24,
          paddingBottom: 48,
        }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <BackButton />
        <View className="mb-8">
          <Text className="text-xs font-bold tracking-[3px]" style={{ color: COLORS.cyan }}>
            TRUSTLENS / SCANNER
          </Text>

          <Text className="mt-3 text-3xl font-bold text-white">Image scanner</Text>

          <Text className="mt-3 text-sm leading-6" style={{ color: COLORS.secondary }}>
            Investigate suspicious screenshots, messages, emails, transaction requests and
            recruitment offers.
          </Text>
        </View>

        {!analysis && (
          <>
            <SectionLabel>Evidence screenshots</SectionLabel>

            <View
              className="mb-6 rounded-2xl border p-4"
              style={{
                backgroundColor: COLORS.card,
                borderColor: COLORS.border,
              }}>
              <ImagePickerCard
                images={selectedImages}
                disabled={isProcessing}
                onImagesChange={handleImagesChange}
              />
            </View>

            <View
              className="mb-6 rounded-2xl border p-4"
              style={{
                backgroundColor: '#11113B',
                borderColor: COLORS.border,
              }}>
              <View className="flex-row items-center">
                <View
                  className="mr-3 h-9 w-9 items-center justify-center rounded-xl"
                  style={{ backgroundColor: '#22D3EE18' }}>
                  <Text style={{ color: COLORS.cyan, fontSize: 18 }}>i</Text>
                </View>

                <Text className="font-bold" style={{ color: COLORS.cyan }}>
                  Evidence processing
                </Text>
              </View>

              <Text className="mt-3 text-sm leading-6" style={{ color: COLORS.secondary }}>
                TRUSTLENS extracts readable text from each screenshot on your device. You can review
                and edit the combined text before sending it for analysis.
              </Text>
            </View>

            <Pressable
              onPress={handleExtractText}
              disabled={!canExtract}
              style={{
                backgroundColor: canExtract ? COLORS.primary : '#29295A',
                opacity: selectedImages.length > 0 ? 1 : 0.55,
              }}
              className="mb-5 flex-row items-center justify-center rounded-2xl py-4">
              {isExtracting ? (
                <>
                  <ActivityIndicator color="#FFFFFF" />
                  <Text className="ml-3 font-bold text-white">
                    {ocrProgress
                      ? `Processing screenshot ${ocrProgress.current} of ${ocrProgress.total}...`
                      : 'Extracting text...'}
                  </Text>
                </>
              ) : (
                <Text className="font-bold text-white">
                  {selectedImages.length > 1
                    ? 'Extract text from screenshots'
                    : 'Extract text from image'}
                </Text>
              )}
            </Pressable>

            {ocrError ? <ErrorCard title="Text extraction failed" message={ocrError} /> : null}

            {ocrNotice ? (
              <WarningCard title="Some screenshots were skipped" message={ocrNotice} />
            ) : null}

            {extractedText.length > 0 && (
              <View className="mb-6">
                <View className="mb-2 flex-row items-center justify-between">
                  <SectionLabel>Extracted text</SectionLabel>

                  <Text className="text-xs" style={{ color: COLORS.cyan }}>
                    READY FOR REVIEW
                  </Text>
                </View>

                <Text className="mb-4 text-sm leading-6" style={{ color: COLORS.secondary }}>
                  {selectedImages.length > 1
                    ? 'Review the combined text from your screenshots. Each screenshot is separated by a SCREENSHOT label. You can make corrections before starting the investigation.'
                    : 'Review the extracted content. You can make corrections before starting the investigation.'}
                </Text>

                <TextInput
                  multiline
                  value={extractedText}
                  onChangeText={(value) => {
                    setExtractedText(value);
                    setAnalysisError('');
                  }}
                  textAlignVertical="top"
                  selectionColor={COLORS.cyan}
                  maxLength={10000}
                  placeholder="Extracted text will appear here..."
                  placeholderTextColor={COLORS.muted}
                  style={{
                    minHeight: 190,
                    backgroundColor: COLORS.input,
                    borderColor: COLORS.border,
                    borderWidth: 1,
                    borderRadius: 16,
                    padding: 16,
                    color: COLORS.text,
                    fontSize: 14,
                    lineHeight: 23,
                  }}
                />

                <Text className="mt-2 text-right text-xs" style={{ color: COLORS.muted }}>
                  {extractedText.length.toLocaleString()}/10,000 characters
                </Text>

                {analysisError ? (
                  <Text className="mt-3 text-sm" style={{ color: COLORS.danger }}>
                    {analysisError}
                  </Text>
                ) : null}

                <Pressable
                  onPress={handleAnalyze}
                  disabled={isAnalyzing || !extractedText.trim()}
                  style={{
                    backgroundColor: COLORS.primary,
                    opacity: isAnalyzing || !extractedText.trim() ? 0.6 : 1,
                  }}
                  className="mt-5 flex-row items-center justify-center rounded-2xl py-4">
                  {isAnalyzing ? (
                    <>
                      <ActivityIndicator color="#FFFFFF" />
                      <Text className="ml-3 font-bold text-white">Analyzing evidence...</Text>
                    </>
                  ) : (
                    <Text className="font-bold text-white">Analyze extracted text</Text>
                  )}
                </Pressable>
              </View>
            )}
          </>
        )}

        {analysis && (
          <View>
            {saveStatus ? (
              <Text
                className="mb-4 text-sm leading-5"
                style={{
                  color: saveStatus.startsWith('Investigation saved')
                    ? COLORS.success
                    : COLORS.warning,
                }}>
                {saveStatus}
              </Text>
            ) : null}

            <View
              className="mb-5 rounded-2xl border p-4"
              style={{
                backgroundColor: COLORS.card,
                borderColor: COLORS.border,
              }}>
              <Text className="font-bold" style={{ color: COLORS.cyan }}>
                Image investigation
              </Text>

              <Text className="mt-2 text-sm leading-6" style={{ color: COLORS.secondary }}>
                {readableCount > 1
                  ? `This assessment was generated using text extracted from ${readableCount} of your uploaded screenshots.`
                  : 'This assessment was generated using text extracted from your uploaded screenshot.'}
              </Text>

              {hasSkippedScreenshots ? (
                <Text className="mt-2 text-sm leading-6" style={{ color: COLORS.warning }}>
                  {ocrNotice
                    ? `${ocrNotice} This is not a complete analysis of every selected screenshot.`
                    : `Only ${readableCount} of ${ocrSections.length} screenshots were readable. The skipped screenshots were not included in this analysis.`}
                </Text>
              ) : null}
            </View>

            <View
              className="rounded-2xl border p-5"
              style={{
                backgroundColor: COLORS.card,
                borderColor: COLORS.border,
              }}>
              <Text className="text-sm" style={{ color: COLORS.secondary }}>
                Overall risk score
              </Text>

              <View className="mt-3 flex-row items-center justify-between">
                <Text className="text-5xl font-bold" style={{ color: riskColor }}>
                  {analysis.result.score}
                  <Text className="text-xl">/100</Text>
                </Text>

                <View
                  className="rounded-full px-4 py-2"
                  style={{ backgroundColor: `${riskColor}20` }}>
                  <Text className="font-bold uppercase" style={{ color: riskColor }}>
                    {analysis.result.level}
                  </Text>
                </View>
              </View>

              <Text className="mt-4 text-sm leading-6" style={{ color: COLORS.secondary }}>
                {analysis.result.summary}
              </Text>
            </View>

            <Text className="mt-7 mb-3 text-lg font-bold text-white">
              Detected indicators ({analysis.result.signalsCount})
            </Text>

            {analysis.result.signals.length === 0 ? (
              <View
                className="rounded-2xl border p-4"
                style={{
                  backgroundColor: COLORS.card,
                  borderColor: COLORS.border,
                }}>
                <Text className="text-sm leading-6" style={{ color: COLORS.secondary }}>
                  No warning indicators were detected by the current analysis. This does not
                  guarantee that the content is safe.
                </Text>
              </View>
            ) : (
              analysis.result.signals.map((signal, index) => (
                <View
                  key={`${signal.ruleId}-${index}`}
                  className="mb-3 rounded-2xl border p-4"
                  style={{
                    backgroundColor: COLORS.card,
                    borderColor: COLORS.border,
                  }}>
                  <View className="flex-row items-center justify-between">
                    <Text className="flex-1 font-bold text-white capitalize">
                      {signal.category.replace(/_/g, ' ')}
                    </Text>

                    <Text className="text-xs font-semibold" style={{ color: COLORS.orange }}>
                      Severity {signal.severity}/5
                    </Text>
                  </View>

                  <Text className="mt-3 text-sm leading-6" style={{ color: COLORS.secondary }}>
                    {signal.description}
                  </Text>

                  {signal.evidence.length > 0 && (
                    <>
                      <Text
                        className="mt-4 mb-2 text-xs font-bold tracking-wider"
                        style={{ color: COLORS.cyan }}>
                        EVIDENCE
                      </Text>

                      {signal.evidence.map((item, evidenceIndex) => (
                        <Text
                          key={`${signal.ruleId}-${evidenceIndex}`}
                          className="mb-2 rounded-xl p-3 text-sm leading-5"
                          style={{
                            backgroundColor: COLORS.input,
                            color: COLORS.text,
                          }}>
                          {`"${item}"`}
                        </Text>
                      ))}
                    </>
                  )}
                </View>
              ))
            )}

            <View
              className="mt-4 rounded-2xl border p-4"
              style={{
                backgroundColor: COLORS.card,
                borderColor: COLORS.border,
              }}>
              <Text className="font-bold" style={{ color: COLORS.cyan }}>
                Recommendation
              </Text>

              <Text className="mt-3 text-sm leading-6" style={{ color: COLORS.secondary }}>
                {analysis.result.recommendation}
              </Text>
            </View>

            <Pressable
              onPress={handleAnalyzeAnother}
              style={{ backgroundColor: COLORS.primary }}
              className="mt-6 items-center rounded-2xl py-4">
              <Text className="font-bold text-white">Analyze another image</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
