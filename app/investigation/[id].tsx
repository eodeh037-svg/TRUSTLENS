import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BackButton } from '@/src/components/navigation';
import { auth } from '@/src/services/firebase/firebase.config';
import { getInvestigationById } from '@/src/services/firebase/firestore.service';

type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

interface InvestigationSignal {
  ruleId?: string;
  category?: string;
  description?: string;
  severity?: number;
  evidence?: string[];
}

interface InvestigationRecord {
  id: string;
  title?: string;
  inputType: 'text' | 'image' | 'url';
  originalText?: string;
  extractedText?: string;
  submittedUrl?: string;
  riskScore: number;
  riskLevel: RiskLevel;
  summary: string;
  signals: InvestigationSignal[];
  recommendations: string[];
  createdAt?:
    | {
        toDate?: () => Date;
        seconds?: number;
      }
    | Date
    | null;
  analyzedAt?:
    | {
        toDate?: () => Date;
        seconds?: number;
      }
    | Date
    | null;
}

const riskStyles: Record<RiskLevel, { color: string; background: string; label: string }> = {
  low: {
    color: '#22C55E',
    background: '#123322',
    label: 'Low Risk',
  },
  medium: {
    color: '#FACC15',
    background: '#39300F',
    label: 'Medium Risk',
  },
  high: {
    color: '#FB923C',
    background: '#3D2418',
    label: 'High Risk',
  },
  critical: {
    color: '#F87171',
    background: '#3D171D',
    label: 'Critical Risk',
  },
};

function formatDate(value: InvestigationRecord['createdAt']) {
  if (!value) return 'Date unavailable';

  let date: Date;

  if (value instanceof Date) {
    date = value;
  } else if (value.toDate) {
    date = value.toDate();
  } else if (value.seconds) {
    date = new Date(value.seconds * 1000);
  } else {
    return 'Date unavailable';
  }

  if (Number.isNaN(date.getTime())) return 'Date unavailable';

  return date.toLocaleString(undefined, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function InvestigationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const [investigation, setInvestigation] = useState<InvestigationRecord | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isActive = true;

    const loadInvestigation = async () => {
      const user = auth.currentUser;

      if (!user) {
        if (isActive) {
          setError('Please sign in to view this investigation.');
          setLoading(false);
        }
        return;
      }

      if (!id || Array.isArray(id)) {
        if (isActive) {
          setError('Invalid investigation ID.');
          setLoading(false);
        }
        return;
      }

      try {
        const result = await getInvestigationById(user.uid, id);

        if (!isActive) return;

        if (!result) {
          setError('This investigation could not be found.');
          return;
        }

        setInvestigation(result as InvestigationRecord);
      } catch (err) {
        console.error('Investigation loading error:', err);

        if (isActive) {
          setError('Unable to load this report. Please try again.');
        }
      } finally {
        if (isActive) setLoading(false);
      }
    };

    loadInvestigation();

    return () => {
      isActive = false;
    };
  }, [id]);

  if (loading) {
    return (
      <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: '#0B0B2F' }}>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#6C4DFF" />
          <Text className="mt-4 text-sm text-[#A5A5C7]">Loading investigation...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !investigation) {
    return (
      <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: '#0B0B2F' }}>
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-xl font-bold text-white">Report unavailable</Text>

          <Text className="mt-3 text-center text-sm leading-6 text-[#A5A5C7]">
            {error || 'This investigation does not exist.'}
          </Text>

          <Pressable
            onPress={() => router.back()}
            className="mt-6 rounded-xl bg-[#6C4DFF] px-6 py-3">
            <Text className="font-semibold text-white">Go back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const risk = riskStyles[investigation.riskLevel] ?? riskStyles.low;

  const evidence =
    investigation.originalText || investigation.extractedText || investigation.submittedUrl;

  return (
    <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: '#0B0B2F' }}>
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 48 }}
        showsVerticalScrollIndicator={false}>
        <BackButton label="Back to History" />

        <Text className="text-2xl font-bold text-white">Investigation Report</Text>

        <Text className="mt-2 text-sm text-[#A5A5C7]">
          {investigation.title || 'Untitled investigation'}
        </Text>

        <View className="mt-6 rounded-2xl border border-[#393979] bg-[#15153D] p-5">
          <View className="flex-row items-center justify-between">
            <Text className="text-sm text-[#A5A5C7]">Overall risk assessment</Text>

            <View className="rounded-full px-3 py-2" style={{ backgroundColor: risk.background }}>
              <Text className="text-xs font-bold" style={{ color: risk.color }}>
                {risk.label}
              </Text>
            </View>
          </View>

          <View className="mt-5 flex-row items-end">
            <Text className="text-5xl font-bold" style={{ color: risk.color }}>
              {investigation.riskScore}
            </Text>

            <Text className="mb-2 ml-2 text-sm text-[#A5A5C7]">/ 100</Text>
          </View>

          <View className="mt-5 h-2 overflow-hidden rounded-full bg-[#292956]">
            <View
              className="h-full rounded-full"
              style={{
                width: `${Math.max(0, Math.min(100, investigation.riskScore))}%`,
                backgroundColor: risk.color,
              }}
            />
          </View>

          <Text className="mt-4 text-xs text-[#A5A5C7]">
            Scan type: {investigation.inputType.toUpperCase()}
          </Text>

          <Text className="mt-1 text-xs text-[#A5A5C7]">
            Analyzed: {formatDate(investigation.createdAt)}
          </Text>
        </View>

        <View className="mt-6">
          <Text className="text-lg font-bold text-white">Analysis Summary</Text>

          <View className="mt-3 rounded-2xl border border-[#393979] bg-[#15153D] p-4">
            <Text className="text-sm leading-6 text-[#D0D0E8]">
              {investigation.summary || 'No summary available.'}
            </Text>
          </View>
        </View>

        {evidence ? (
          <View className="mt-6">
            <Text className="text-lg font-bold text-white">Submitted Evidence</Text>

            <View className="mt-3 rounded-2xl border border-[#393979] bg-[#15153D] p-4">
              <Text className="text-sm leading-6 text-[#D0D0E8]">{evidence}</Text>
            </View>

            {investigation.inputType === 'image' && (
              <Text className="mt-2 text-xs leading-5 text-[#A5A5C7]">
                This report contains the text extracted from the image. The original image file is
                not currently stored in this report.
              </Text>
            )}
          </View>
        ) : null}

        <View className="mt-6">
          <View className="flex-row items-center justify-between">
            <Text className="text-lg font-bold text-white">Detection Signals</Text>

            <Text className="text-sm text-[#22D3EE]">
              {investigation.signals?.length ?? 0} detected
            </Text>
          </View>

          {investigation.signals?.length ? (
            <View className="mt-3 gap-3">
              {investigation.signals.map((signal, index) => (
                <View
                  key={`${signal.ruleId ?? 'signal'}-${index}`}
                  className="rounded-2xl border border-[#393979] bg-[#15153D] p-4">
                  <View className="flex-row items-center justify-between">
                    <Text className="flex-1 text-sm font-semibold text-white capitalize">
                      {(signal.category || 'Security signal').replace(/_/g, ' ')}
                    </Text>

                    {typeof signal.severity === 'number' && (
                      <Text className="ml-3 text-xs font-bold text-[#FB923C]">
                        Severity {signal.severity}
                      </Text>
                    )}
                  </View>

                  <Text className="mt-2 text-sm leading-6 text-[#A5A5C7]">
                    {signal.description || 'No description available.'}
                  </Text>

                  {!!signal.evidence?.length && (
                    <View className="mt-3 rounded-xl bg-[#0B0B2F] p-3">
                      <Text className="mb-2 text-xs font-semibold text-[#22D3EE]">Evidence</Text>

                      {signal.evidence.map((item, evidenceIndex) => (
                        <Text
                          key={`${index}-evidence-${evidenceIndex}`}
                          className="mb-1 text-xs leading-5 text-[#D0D0E8]">
                          • {item}
                        </Text>
                      ))}
                    </View>
                  )}
                </View>
              ))}
            </View>
          ) : (
            <View className="mt-3 rounded-2xl border border-[#393979] bg-[#15153D] p-4">
              <Text className="text-sm text-[#A5A5C7]">No detection signals were recorded.</Text>
            </View>
          )}
        </View>

        <View className="mt-6">
          <Text className="text-lg font-bold text-white">Recommendations</Text>

          <View className="mt-3 rounded-2xl border border-[#393979] bg-[#15153D] p-4">
            {investigation.recommendations?.length ? (
              investigation.recommendations.map((item, index) => (
                <View key={index} className="mb-3 flex-row">
                  <Text className="mr-3 text-[#22D3EE]">✓</Text>
                  <Text className="flex-1 text-sm leading-6 text-[#D0D0E8]">{item}</Text>
                </View>
              ))
            ) : (
              <Text className="text-sm text-[#A5A5C7]">No recommendations recorded.</Text>
            )}
          </View>
        </View>

        <Text className="mt-8 text-center text-xs leading-5 text-[#7777A5]">
          TRUSTLENS analysis is intended to help identify potential threats. Always verify
          suspicious claims independently.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
