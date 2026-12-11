import React from 'react';
import { View, Text, ScrollView, Pressable, StatusBar } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function DashBoard() {
  const router = useRouter();

  const scanOptions = [
    {
      icon: '✉️',
      title: 'Text Analysis',
      description: 'Check suspicious messages',
      route: '/scanner/text',
      color: '#6C4DFF',
    },
    {
      icon: '🔗',
      title: 'URL Scanner',
      description: 'Inspect suspicious links',
      route: '/scanner/url',
      color: '#22D3EE',
    },
    {
      icon: '📷',
      title: 'Image Scanner',
      description: 'Extract and analyze text',
      route: '/scanner/image',
      color: '#A78BFA',
    },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#0B0B2F' }}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 22, paddingTop: 20, paddingBottom: 35 }}
        showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="mb-8 flex-row items-center justify-between">
          <View>
            <Text className="text-sm text-gray-400">YOUR SECURITY WORKSPACE</Text>

            <Text className="mt-1 text-2xl font-bold text-white">
              TRUST<Text className="text-[#6C4DFF]">LENS</Text>
            </Text>
          </View>

          <Pressable
            onPress={() => router.push('/profile')}
            className="h-12 w-12 items-center justify-center rounded-full border border-[#393979] bg-[#202052]">
            <Text className="text-xl">👤</Text>
          </Pressable>
        </View>

        {/* Welcome */}
        <View className="mb-7">
          <Text className="text-3xl font-bold text-white">Stay one step ahead.</Text>

          <Text className="mt-2 text-base leading-6 text-gray-400">
            Investigate suspicious messages, links and images before you trust them.
          </Text>
        </View>

        {/* Main Investigation Card */}
        <View className="mb-8 rounded-3xl border border-[#393979] bg-[#171744] p-6">
          <View className="flex-row items-center justify-between">
            <View className="rounded-full bg-[#28205D] px-3 py-2">
              <Text className="text-xs font-semibold text-[#A99AFF]">YOUR DIGITAL SHIELD</Text>
            </View>

            <Text className="text-3xl">🛡️</Text>
          </View>

          <Text className="mt-5 text-2xl font-bold text-white">Something look suspicious?</Text>

          <Text className="mt-2 text-sm leading-6 text-gray-400">
            {"Don't take chances. Run an investigation and discover potential threat indicators."}
          </Text>

          <Pressable
            onPress={() => router.push('/scan')}
            className="mt-6 items-center rounded-xl bg-[#6C4DFF] py-4 active:opacity-80">
            <Text className="text-base font-bold text-white">Start Investigation →</Text>
          </Pressable>
        </View>

        {/* Scan Options */}
        <View className="mb-8">
          <View className="mb-4 flex-row items-center justify-between">
            <Text className="text-xl font-bold text-white">Investigation Tools</Text>

            <Text className="text-xs text-gray-500">03 TOOLS</Text>
          </View>

          <View className="gap-3">
            {scanOptions.map((option) => (
              <Pressable
                key={option.title}
                onPress={() => router.push(option.route as any)}
                className="flex-row items-center rounded-2xl border border-[#303064] bg-[#15153D] p-4 active:opacity-80">
                <View
                  style={{ backgroundColor: `${option.color}20` }}
                  className="h-14 w-14 items-center justify-center rounded-xl">
                  <Text className="text-2xl">{option.icon}</Text>
                </View>

                <View className="ml-4 flex-1">
                  <Text className="text-base font-semibold text-white">{option.title}</Text>

                  <Text className="mt-1 text-xs text-gray-400">{option.description}</Text>
                </View>

                <Text className="text-xl text-gray-400">›</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Security Features */}
        <View className="mb-8">
          <Text className="mb-4 text-xl font-bold text-white">Your Protection</Text>

          <View className="flex-row gap-3">
            <View className="flex-1 rounded-2xl border border-[#303064] bg-[#15153D] p-4">
              <Text className="text-2xl">🔍</Text>
              <Text className="mt-3 font-semibold text-white">Threat Detection</Text>
              <Text className="mt-1 text-xs leading-5 text-gray-400">
                Identify suspicious patterns and signals.
              </Text>
            </View>

            <View className="flex-1 rounded-2xl border border-[#303064] bg-[#15153D] p-4">
              <Text className="text-2xl">📁</Text>
              <Text className="mt-3 font-semibold text-white">Evidence History</Text>
              <Text className="mt-1 text-xs leading-5 text-gray-400">
                Keep track of your investigations.
              </Text>
            </View>
          </View>
        </View>

        {/* Recent Activity */}
        <View className="mb-5">
          <View className="mb-4 flex-row items-center justify-between">
            <Text className="text-xl font-bold text-white">Recent Investigations</Text>

            <Pressable onPress={() => router.push('/history')}>
              <Text className="text-sm font-semibold text-[#22D3EE]">View All</Text>
            </Pressable>
          </View>

          <View className="items-center rounded-2xl border border-[#303064] bg-[#15153D] p-6">
            <Text className="text-3xl">📋</Text>

            <Text className="mt-3 font-semibold text-white">No investigations yet</Text>

            <Text className="mt-2 text-center text-xs leading-5 text-gray-400">
              Your completed investigations will appear here.
            </Text>

            <Pressable onPress={() => router.push('/scan')} className="mt-4">
              <Text className="text-sm font-semibold text-[#22D3EE]">
                Start your first investigation →
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Footer */}
        <Text className="mt-4 text-center text-xs text-gray-600">
          TRUSTLENS • Scan. Verify. Stay Safe.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
