import { router } from 'expo-router';
import { Pressable, Text } from 'react-native';

export interface BackButtonProps {
  label?: string;
  fallbackHref?: '/';
}

export function BackButton({ label = 'Back', fallbackHref = '/' }: BackButtonProps) {
  const handlePress = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace(fallbackHref);
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={handlePress}
      className="mb-6 flex-row items-center self-start py-2 pr-4 active:opacity-70">
      <Text className="text-lg font-semibold text-[#22D3EE]">←</Text>
      <Text className="ml-2 text-sm font-semibold text-[#22D3EE]">{label}</Text>
    </Pressable>
  );
}
