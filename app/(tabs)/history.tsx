import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { auth } from '@/src/services/firebase/firebase.config';
import { getInvestigationHistory } from '@/src/services/firebase/firestore.service';
import { SafeAreaView } from 'react-native-safe-area-context';
type RiskLevel = 'low' | 'medium' | 'high' | 'critical';
type InputType = 'text' | 'image' | 'url';

interface InvestigationRecord {
  id: string;
  title?: string;
  inputType: InputType;
  riskScore: number;
  riskLevel: RiskLevel;
  summary: string;
  createdAt?:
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
    label: 'Low risk',
  },
  medium: {
    color: '#FACC15',
    background: '#39300F',
    label: 'Medium risk',
  },
  high: {
    color: '#FB923C',
    background: '#3D2418',
    label: 'High risk',
  },
  critical: {
    color: '#F87171',
    background: '#3D171D',
    label: 'Critical',
  },
};

const typeLabels: Record<InputType, string> = {
  text: 'Text scan',
  image: 'Image scan',
  url: 'URL scan',
};

function formatDate(value: InvestigationRecord['createdAt']) {
  if (!value) return 'Date unavailable';

  let date: Date;

  if (value instanceof Date) {
    date = value;
  } else if (typeof value === 'object' && value && value.toDate) {
    date = value.toDate();
  } else if (typeof value === 'object' && value && value.seconds) {
    date = new Date(value.seconds * 1000);
  } else {
    return 'Date unavailable';
  }

  if (Number.isNaN(date.getTime())) return 'Date unavailable';

  return date.toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function HistoryScreen() {
  const [investigations, setInvestigations] = useState<InvestigationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadHistory = useCallback(async () => {
    const user = auth.currentUser;

    if (!user) {
      setInvestigations([]);
      setError('Please sign in to view your investigation history.');
      setLoading(false);
      setRefreshing(false);
      return;
    }

    try {
      setError('');

      const records = await getInvestigationHistory(user.uid);

      setInvestigations(records as InvestigationRecord[]);
    } catch (err) {
      console.error('History loading error:', err);
      setError('Unable to load your investigation history. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [loadHistory])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    loadHistory();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#0B0B2F' }}>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor="#6C4DFF" />
        }>
        <View className="mb-7">
          <Text className="text-3xl font-bold text-white">Investigation History</Text>
          <Text className="mt-2 text-sm text-[#A5A5C7]">
            Review your previous security investigations.
          </Text>
        </View>

        <View className="mb-6 flex-row gap-3">
          <View className="flex-1 rounded-2xl border border-[#393979] bg-[#15153D] p-4">
            <Text className="text-xs text-[#A5A5C7]">Total scans</Text>
            <Text className="mt-2 text-2xl font-bold text-white">{investigations.length}</Text>
          </View>

          <View className="flex-1 rounded-2xl border border-[#393979] bg-[#15153D] p-4">
            <Text className="text-xs text-[#A5A5C7]">High / critical</Text>
            <Text className="mt-2 text-2xl font-bold text-[#F87171]">
              {
                investigations.filter(
                  (item) => item.riskLevel === 'high' || item.riskLevel === 'critical'
                ).length
              }
            </Text>
          </View>
        </View>

        {loading ? (
          <View className="items-center py-20">
            <ActivityIndicator size="large" color="#6C4DFF" />
            <Text className="mt-4 text-sm text-[#A5A5C7]">Loading investigations...</Text>
          </View>
        ) : error ? (
          <View className="items-center rounded-2xl border border-[#393979] bg-[#15153D] p-6">
            <Text className="text-center text-base font-semibold text-white">
              Something went wrong
            </Text>
            <Text className="mt-2 text-center text-sm text-[#A5A5C7]">{error}</Text>
            <Pressable onPress={loadHistory} className="mt-5 rounded-xl bg-[#6C4DFF] px-6 py-3">
              <Text className="font-semibold text-white">Try again</Text>
            </Pressable>
          </View>
        ) : investigations.length === 0 ? (
          <View className="items-center rounded-2xl border border-[#393979] bg-[#15153D] px-6 py-12">
            <Text className="text-4xl">🔍</Text>
            <Text className="mt-4 text-lg font-semibold text-white">No investigations yet</Text>
            <Text className="mt-2 text-center text-sm leading-6 text-[#A5A5C7]">
              Your completed text, image, and URL investigations will appear here.
            </Text>
            <Pressable
              onPress={() => router.push('/scanner/text')}
              className="mt-6 rounded-xl bg-[#6C4DFF] px-6 py-3">
              <Text className="font-semibold text-white">Start a scan</Text>
            </Pressable>
          </View>
        ) : (
          <View className="gap-4">
            {investigations.map((item) => {
              const risk = riskStyles[item.riskLevel] ?? riskStyles.low;

              return (
                <Pressable
                  key={item.id}
                  onPress={() =>
                    router.push({
                      pathname: '/investigation/[id]',
                      params: { id: item.id },
                    })
                  }
                  className="rounded-2xl border border-[#393979] bg-[#15153D] p-4 active:opacity-80">
                  <View className="flex-row items-center justify-between">
                    <View className="flex-1 flex-row items-center gap-2">
                      <View className="rounded-lg bg-[#24245A] px-3 py-2">
                        <Text className="text-xs font-medium text-[#A5A5C7]">
                          {typeLabels[item.inputType] ?? 'Investigation'}
                        </Text>
                      </View>
                    </View>

                    <View
                      className="rounded-full px-3 py-1"
                      style={{ backgroundColor: risk.background }}>
                      <Text className="text-xs font-semibold" style={{ color: risk.color }}>
                        {risk.label}
                      </Text>
                    </View>
                  </View>

                  <Text className="mt-4 text-base font-semibold text-white" numberOfLines={2}>
                    {item.title || 'Untitled investigation'}
                  </Text>

                  <Text className="mt-2 text-sm leading-5 text-[#A5A5C7]" numberOfLines={2}>
                    {item.summary}
                  </Text>

                  <View className="mt-4 flex-row items-center justify-between border-t border-[#393979] pt-3">
                    <View>
                      <Text className="text-xs text-[#A5A5C7]">Risk score</Text>
                      <Text className="mt-1 text-xl font-bold" style={{ color: risk.color }}>
                        {item.riskScore}/100
                      </Text>
                    </View>

                    <View className="items-end">
                      <Text className="text-xs text-[#A5A5C7]">{formatDate(item.createdAt)}</Text>
                      <Text className="mt-2 text-xs font-semibold text-[#22D3EE]">
                        View report →
                      </Text>
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
