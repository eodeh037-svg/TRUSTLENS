import { Text, View } from 'react-native';

export interface ScreenPlaceholderProps {
  title: string;
  description?: string;
  route?: string;
}

export function ScreenPlaceholder({ title, description, route }: ScreenPlaceholderProps) {
  return (
    <View className="flex-1 items-center justify-center bg-white px-6">
      <Text className="text-2xl font-bold text-slate-900">{title}</Text>
      {route ? <Text className="mt-1 text-xs text-slate-400">{route}</Text> : null}
      {description ? (
        <Text className="mt-4 text-center text-base text-slate-500">{description}</Text>
      ) : null}
      <Text className="mt-8 text-xs tracking-widest text-slate-300 uppercase">Coming soon</Text>
    </View>
  );
}
