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

import { analyzeText } from '../../src/features/scanner/services/text-analysis.service';
import { BackButton } from '@/src/components/navigation';
import type { AnalyzeTextResponse, RiskLevel } from '@/src/types/analysis.types.js';
import { auth } from '@/src/services/firebase/firebase.config';
import { saveInvestigation } from '@/src/services/firebase/firestore.service';

const riskColors: Record<RiskLevel, string> = {
  low: '#22C55E',
  medium: '#EAB308',
  high: '#F97316',
  critical: '#EF4444',
};

export default function TextScannerScreen() {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [saveStatus, setSaveStatus] = useState('');
  const [analysis, setAnalysis] = useState<AnalyzeTextResponse | null>(null);

  const handleAnalyze = async () => {
    const trimmedText = text.trim();

    if (!trimmedText) {
      setError('Please enter some text to analyze.');
      return;
    }

    if (trimmedText.length > 10000) {
      setError('Text cannot exceed 10,000 characters.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setSaveStatus('');
      setAnalysis(null);

      const response = await analyzeText(trimmedText);

      setAnalysis(response);

      try {
        const user = auth.currentUser;

        if (!user) {
          throw new Error('You must be signed in to save this investigation.');
        }

        await saveInvestigation(user.uid, {
          title: trimmedText.replace(/\s+/g, ' ').slice(0, 60),
          inputType: 'text',
          originalText: trimmedText,
          riskScore: response.result.score,
          riskLevel: response.result.level,
          summary: response.result.summary,
          signals: response.result.signals,
          recommendations: [response.result.recommendation],
        });

        setSaveStatus('Investigation saved successfully.');
      } catch (saveError) {
        console.error('Failed to save investigation:', saveError);
        setSaveStatus(
          saveError instanceof Error
            ? `Analysis complete, but saving failed: ${saveError.message}`
            : 'Analysis complete, but saving failed.'
        );
      }
    } catch (err: unknown) {
      console.error('Text analysis failed:', err);

      const message = err instanceof Error ? err.message : 'Something went wrong.';

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const resetAnalysis = () => {
    setText('');
    setAnalysis(null);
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
          keyboardShouldPersistTaps="handled">
          <BackButton />
          <Text className="text-sm font-semibold tracking-widest text-[#22D3EE]">
            TRUSTLENS / TEXT ANALYSIS
          </Text>

          <Text className="mt-3 text-3xl font-bold text-white">Inspect a message</Text>

          <Text className="mt-2 text-sm leading-6 text-[#A5A5C7]">
            Paste a suspicious message, email or conversation to identify potential warning signs.
          </Text>

          {!analysis && (
            <>
              <View className="mt-8">
                <View className="mb-3 flex-row items-center justify-between">
                  <Text className="text-sm font-semibold text-white">Message content</Text>

                  <Text className="text-xs text-[#7777A8]">{text.length}/10,000</Text>
                </View>

                <TextInput
                  value={text}
                  onChangeText={(value) => {
                    setText(value);
                    setError('');
                  }}
                  multiline
                  textAlignVertical="top"
                  maxLength={10000}
                  placeholder="Paste the suspicious message here..."
                  placeholderTextColor="#7777A8"
                  className="min-h-[220px] rounded-2xl border border-[#393979] bg-[#15153D] p-4 text-base leading-6 text-white"
                />
              </View>

              {error ? <Text className="mt-3 text-sm text-[#EF4444]">{error}</Text> : null}

              <Pressable
                onPress={handleAnalyze}
                disabled={loading}
                className="mt-6 flex-row items-center justify-center rounded-xl bg-[#6C4DFF] py-4 active:opacity-80"
                style={{ opacity: loading ? 0.7 : 1 }}>
                {loading ? (
                  <>
                    <ActivityIndicator color="#FFFFFF" />
                    <Text className="ml-3 font-bold text-white">Analyzing...</Text>
                  </>
                ) : (
                  <Text className="font-bold text-white">Analyze message</Text>
                )}
              </Pressable>
            </>
          )}

          {analysis && (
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

              <View className="rounded-2xl border border-[#393979] bg-[#15153D] p-5">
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
                  No warning indicators were detected by the current ruleset. This does not
                  guarantee that the content is safe.
                </Text>
              ) : (
                analysis.result.signals.map((signal) => (
                  <View
                    key={signal.ruleId}
                    className="mb-3 rounded-xl border border-[#393979] bg-[#15153D] p-4">
                    <View className="flex-row items-center justify-between">
                      <Text className="flex-1 font-bold text-white">
                        {signal.category.replace('_', ' ')}
                      </Text>

                      <Text className="text-xs text-[#F97316]">Severity {signal.severity}/5</Text>
                    </View>

                    <Text className="mt-2 text-sm leading-5 text-[#A5A5C7]">
                      {signal.description}
                    </Text>

                    <Text className="mt-4 mb-2 text-xs font-semibold text-[#22D3EE]">EVIDENCE</Text>

                    {signal.evidence.map((item, index) => (
                      <Text
                        key={`${signal.ruleId}-${index}`}
                        className="mb-2 rounded-lg bg-[#0B0B2F] p-3 text-sm text-white">
                        {`"${item}"`}
                      </Text>
                    ))}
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
                onPress={resetAnalysis}
                className="mt-6 items-center rounded-xl bg-[#6C4DFF] py-4">
                <Text className="font-bold text-white">Analyze another message</Text>
              </Pressable>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
