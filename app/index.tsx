import { View } from 'react-native';
import { router } from 'expo-router';

import { Button } from '@/components/Button';

import { ScreenContent } from '@/components/ScreenContent';

export default function Home() {
  return (
    <View className={styles.container}>
      <ScreenContent path="app/index.tsx" title="Home" />

      <View className={styles.buttonWrapper}>
        <Button
          title="Show Details"
          onPress={() => router.push({ pathname: '/details', params: { name: 'Dan' } })}
        />
      </View>
    </View>
  );
}

const styles = {
  container: 'flex flex-1 p-safe bg-white',
  buttonWrapper: 'mx-4 pb-safe',
};
