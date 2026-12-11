import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackButton } from '@/src/components/navigation';
import { analyzeText } from '@/src/features/scanner/services/text-analysis.service';
import { auth } from '@/src/services/firebase/firebase.config';
import { saveInvestigation } from '@/src/services/firebase/firestore.service';

import type { AnalyzeTextResponse, RiskLevel } from '@/src/types/analysis.types.js';

const riskColors: Record<RiskLevel, string> = {
  low: '#22C55E',
  medium: '#EAB308',
  high: '#F97316',
  critical: '#EF4444',
};

function normalizeUrl(value: string): string {
  const trimmed = value.trim();

  if (!trimmed) {
    throw new Error('Please enter a URL to analyze.');
  }

  if (/\s/.test(trimmed)) {
    throw new Error('A URL cannot contain spaces.');
  }

  const candidate = /^[a-zA-Z][a-zA-Z\d+.-]*:\/\//.test(trimmed) ? trimmed : `https://${trimmed}`;

  let parsed: URL;

  try {
    parsed = new URL(candidate);
  } catch {
    throw new Error('Please enter a valid URL.');
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new Error('Only HTTP and HTTPS links are supported.');
  }

  if (!parsed.hostname || !parsed.hostname.includes('.')) {
    throw new Error('Please enter a complete website address.');
  }

  if (parsed.username || parsed.password) {
    throw new Error('URLs containing embedded login credentials are not supported.');
  }

  return parsed.toString();
}

export default function UrlScannerScreen() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [saveStatus, setSaveStatus] = useState('');
  const [analysis, setAnalysis] = useState<AnalyzeTextResponse | null>(null);
  const [analyzedUrl, setAnalyzedUrl] = useState('');

  const handleAnalyze = async () => {
    if (loading) return;

    try {
      setError('');
      setSaveStatus('');

      const normalizedUrl = normalizeUrl(url);

      setLoading(true);
      setAnalysis(null);

      const response = await analyzeText(normalizedUrl);

      setAnalyzedUrl(normalizedUrl);
      setAnalysis(response);

      try {
        const user = auth.currentUser;

        if (!user) {
          throw new Error('You must be signed in to save this investigation.');
        }

        await saveInvestigation(user.uid, {
          title: `URL investigation: ${normalizedUrl.slice(0, 45)}`,
          inputType: 'url',
          submittedUrl: normalizedUrl,
          riskScore: response.result.score,
          riskLevel: response.result.level,
          summary: response.result.summary,
          signals: response.result.signals,
          recommendations: [response.result.recommendation],
        });

        setSaveStatus('Investigation saved successfully.');
      } catch (saveError) {
        console.error('Failed to save URL investigation:', saveError);

        setSaveStatus(
          saveError instanceof Error
            ? `Analysis complete, but saving failed: ${saveError.message}`
            : 'Analysis complete, but saving failed.'
        );
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong during URL analysis.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setUrl('');
    setAnalysis(null);
    setAnalyzedUrl('');
    setError('');
    setSaveStatus('');
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: '#0B0B2F' }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ padding: 24, paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <BackButton />
          <Text className="text-sm font-semibold tracking-widest text-[#22D3EE]">
            TRUSTLENS / URL ANALYSIS
          </Text>

          <Text className="mt-3 text-3xl font-bold text-white">Inspect a link</Text>

          <Text className="mt-2 text-sm leading-6 text-[#A5A5C7]">
            Check suspicious website addresses before opening them. TRUSTLENS examines URL patterns
            and potential warning indicators.
          </Text>

          {!analysis ? (
            <>
              <View className="mt-8">
                <Text className="mb-3 text-sm font-semibold text-white">Website URL</Text>

                <TextInput
                  value={url}
                  onChangeText={(value) => {
                    setUrl(value);
                    setError('');
                  }}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="url"
                  textContentType="URL"
                  placeholder="https://example.com"
                  placeholderTextColor="#7777A8"
                  className="rounded-2xl border border-[#393979] bg-[#15153D] p-4 text-base text-white"
                />
              </View>

              <View className="mt-5 rounded-2xl border border-violet-900/50 bg-violet-950/30 p-4">
                <Text className="font-semibold text-violet-300">Stay protected</Text>

                <Text className="mt-2 text-sm leading-6 text-[#B9B1C9]">
                  Never enter your password, banking details or verification codes on a website
                  simply because it looks legitimate.
                </Text>
              </View>

              {error ? (
                <View className="mt-5 rounded-xl border border-red-900/50 bg-red-950/30 p-4">
                  <Text className="text-sm leading-6 text-red-300">{error}</Text>
                </View>
              ) : null}

              <Pressable
                onPress={handleAnalyze}
                disabled={loading || !url.trim()}
                className={`mt-6 flex-row items-center justify-center rounded-xl py-4 ${
                  url.trim() && !loading ? 'bg-[#6C4DFF]' : 'bg-[#292432]'
                }`}>
                {loading ? (
                  <>
                    <ActivityIndicator color="#FFFFFF" />
                    <Text className="ml-3 font-bold text-white">Analyzing URL...</Text>
                  </>
                ) : (
                  <Text className="font-bold text-white">Analyze link</Text>
                )}
              </Pressable>
            </>
          ) : (
            <View className="mt-8">
              {saveStatus ? (
                <Text
                  className="mb-4 text-sm leading-5"
                  style={{
                    color: saveStatus.startsWith('Investigation saved') ? '#22C55E' : '#EAB308',
                  }}>
                  {saveStatus}
                </Text>
              ) : null}

              <View className="rounded-2xl border border-[#393979] bg-[#15153D] p-4">
                <Text className="text-xs font-semibold tracking-wider text-[#22D3EE]">
                  ANALYZED URL
                </Text>

                <Text className="mt-3 text-sm leading-6 text-white">{analyzedUrl}</Text>
              </View>

              <View className="mt-5 rounded-2xl border border-[#393979] bg-[#15153D] p-5">
                <Text className="text-sm text-[#A5A5C7]">Overall risk score</Text>

                <View className="mt-3 flex-row items-center justify-between">
                  <Text
                    className="text-5xl font-bold"
                    style={{ color: riskColors[analysis.result.level] }}>
                    {analysis.result.score}
                    <Text className="text-xl">/100</Text>
                  </Text>

                  <View
                    className="rounded-full px-4 py-2"
                    style={{
                      backgroundColor: `${riskColors[analysis.result.level]}20`,
                    }}>
                    <Text
                      className="font-bold uppercase"
                      style={{ color: riskColors[analysis.result.level] }}>
                      {analysis.result.level}
                    </Text>
                  </View>
                </View>

                <Text className="mt-4 leading-6 text-[#A5A5C7]">{analysis.result.summary}</Text>
              </View>

              <Text className="mt-7 mb-3 text-lg font-bold text-white">
                Detected indicators ({analysis.result.signalsCount})
              </Text>

              {analysis.result.signals.length === 0 ? (
                <Text className="rounded-xl bg-[#15153D] p-4 text-sm leading-6 text-[#A5A5C7]">
                  No warning indicators were detected. This does not guarantee that the website is
                  safe.
                </Text>
              ) : (
                analysis.result.signals.map((signal, index) => (
                  <View
                    key={`${signal.ruleId}-${index}`}
                    className="mb-3 rounded-xl border border-[#393979] bg-[#15153D] p-4">
                    <View className="flex-row items-center justify-between">
                      <Text className="flex-1 font-bold text-white">
                        {signal.category.replace(/_/g, ' ')}
                      </Text>

                      <Text className="text-xs text-[#F97316]">Severity {signal.severity}/5</Text>
                    </View>

                    <Text className="mt-2 text-sm leading-5 text-[#A5A5C7]">
                      {signal.description}
                    </Text>

                    {signal.evidence.length > 0 && (
                      <>
                        <Text className="mt-4 mb-2 text-xs font-semibold text-[#22D3EE]">
                          EVIDENCE
                        </Text>

                        {signal.evidence.map((item, evidenceIndex) => (
                          <Text
                            key={`${signal.ruleId}-${evidenceIndex}`}
                            className="mb-2 rounded-lg bg-[#0B0B2F] p-3 text-sm text-white">
                            {`"${item}"`}
                          </Text>
                        ))}
                      </>
                    )}
                  </View>
                ))
              )}

              <View className="mt-4 rounded-xl border border-[#393979] bg-[#15153D] p-4">
                <Text className="font-bold text-[#22D3EE]">Recommendation</Text>

                <Text className="mt-2 text-sm leading-6 text-[#A5A5C7]">
                  {analysis.result.recommendation}
                </Text>
              </View>

              <Pressable
                onPress={handleReset}
                className="mt-6 items-center rounded-xl bg-[#6C4DFF] py-4">
                <Text className="font-bold text-white">Analyze another link</Text>
              </Pressable>
            </View>
          )}

          <Text className="mt-8 text-center text-xs leading-5 text-[#7777A8]">
            URL pattern analysis is not a live reputation lookup or a guarantee that a website is
            safe.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
