
import { router } from 'expo-router';
import { Image, Pressable, Text, View } from 'react-native';

export default function Welcome() {
  return (
    <View className="flex-1 justify-between bg-[#0B0B2F] px-6 pb-10 pt-16">

      {/* Brand */}
      <View>
        <View className="flex-row items-center gap-3">
          <View className="h-14 w-14 items-center justify-center overflow-hidden rounded-2xl border border-[#393979] bg-[#15153D]">
            <Image
              source={require('../../assets/logo.png')}
              className="h-11 w-11"
              resizeMode="contain"
            />
          </View>

          <View>
            <Text className="text-2xl font-extrabold tracking-wide text-white">
              TRUST<Text className="text-[#6C4DFF]">LENS</Text>
            </Text>
            <Text className="mt-0.5 text-xs font-medium tracking-widest text-[#A5A5C7]">
              SCAN. VERIFY. STAY SAFE.
            </Text>
          </View>
        </View>

        {/* Decorative visual */}
        <View className="mt-14 items-center">
          <View className="h-64 w-64 items-center justify-center rounded-full border border-[#393979] bg-[#15153D]/60">
            <View className="h-48 w-48 items-center justify-center rounded-full border border-[#6C4DFF]/40 bg-[#0B0B2F]">
              <View className="h-28 w-28 items-center justify-center rounded-3xl border border-[#22D3EE]/30 bg-[#15153D]">
                <Text className="text-6xl text-[#22D3EE]">⌕</Text>
              </View>
            </View>

            <View className="absolute right-0 top-12 rounded-full border border-[#22D3EE]/30 bg-[#15153D] px-3 py-2">
              <Text className="text-[10px] font-bold tracking-wider text-[#22D3EE]">
                PROTECTED
              </Text>
            </View>

            <View className="absolute bottom-10 left-0 rounded-full border border-[#6C4DFF]/40 bg-[#15153D] px-3 py-2">
              <Text className="text-[10px] font-bold tracking-wider text-white">
                THREAT CHECK
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Welcome message */}
      <View className="mt-8">
        <Text className="text-xs font-bold tracking-[3px] text-[#22D3EE]">
          YOUR DIGITAL SAFETY STARTS HERE
        </Text>

        <Text className="mt-4 text-4xl font-extrabold leading-[46px] text-white">
          Trust less.
          {'\n'}
          <Text className="text-[#8B76FF]">Verify more.</Text>
        </Text>

        <Text className="mt-4 text-base leading-7 text-[#A5A5C7]">
          Suspicious messages? Unknown links? Unusual offers?
          {'\n'}
          Analyze them, uncover warning signs, and make safer decisions online.
        </Text>
      </View>

      {/* Navigation */}
      <View className="mt-10">
        <Pressable
          className="rounded-2xl bg-[#6C4DFF] py-5 active:opacity-80"
          onPress={() => router.push('/register')}
        >
          <Text className="text-center text-base font-bold text-white">
            Get Started
          </Text>
        </Pressable>

        <Pressable
          className="mt-3 rounded-2xl border border-[#393979] py-5 active:opacity-70"
          onPress={() => router.push('/login')}
        >
          <Text className="text-center text-base font-semibold text-white">
            I already have an account
          </Text>
        </Pressable>

        <Text className="mt-6 text-center text-xs tracking-widest text-[#77779F]">
          BUILT FOR A SAFER DIGITAL WORLD
        </Text>
      </View>
    </View>
  );
}
