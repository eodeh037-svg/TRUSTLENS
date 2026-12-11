import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

const scanOptions = [
  {
    title: 'Analyze text',
    description: 'Inspect messages, emails, job offers and suspicious conversations.',
    icon: 'Aa',
    color: '#6C4DFF',
    href: '/scanner/text' as const,
  },
  {
    title: 'Analyze a URL',
    description: 'Check suspicious links, domains and possible phishing attempts.',
    icon: '↗',
    color: '#22D3EE',
    href: '/scanner/url' as const,
  },
  {
    title: 'Analyze an image',
    description: 'Extract text from screenshots and inspect suspicious content.',
    icon: '▧',
    color: '#A78BFA',
    href: '/scanner/image' as const,
  },
];

export default function ScanScreen() {
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: '#0B0B2F' }}>
      <StatusBar style="light" />

      <View className="flex-1 px-6 pt-5">
        {/* Header */}
        <View className="mb-8">
          <Text className="text-sm font-semibold tracking-widest text-[#22D3EE]">
            TRUSTLENS / SCANNER
          </Text>

          <Text className="mt-3 text-3xl font-bold text-white">New Investigation</Text>

          <Text className="mt-2 text-sm leading-6 text-[#A5A5C7]">
            Examine suspicious content and uncover potential digital threats.
          </Text>
        </View>

        {/* Scanner options */}
        <View className="gap-4">
          {scanOptions.map((option) => (
            <Pressable
              key={option.href}
              onPress={() => router.push(option.href)}
              className="flex-row items-center rounded-2xl border border-[#292957] bg-[#15153D] p-5 active:opacity-70">
              <View
                className="mr-4 h-14 w-14 items-center justify-center rounded-xl"
                style={{ backgroundColor: `${option.color}20` }}>
                <Text className="text-2xl font-bold" style={{ color: option.color }}>
                  {option.icon}
                </Text>
              </View>

              <View className="flex-1">
                <Text className="text-base font-bold text-white">{option.title}</Text>

                <Text className="mt-1 text-xs leading-5 text-[#A5A5C7]">{option.description}</Text>
              </View>

              <Text className="ml-2 text-xl text-[#7777A8]">›</Text>
            </Pressable>
          ))}
        </View>

        {/* Security notice */}
        <View className="mt-7 rounded-2xl border border-[#393979] bg-[#15153D] p-4">
          <Text className="text-sm font-semibold text-[#22D3EE]">Security notice</Text>

          <Text className="mt-2 text-xs leading-5 text-[#A5A5C7]">
            TRUSTLENS provides automated risk assessments based on detected indicators. Always
            review the evidence before deciding whether content is safe.
          </Text>
        </View>

        <View className="mt-auto pt-8 pb-5">
          <Text className="text-center text-xs tracking-widest text-[#7777A8]">
            INVESTIGATE · UNDERSTAND · PROTECT
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
