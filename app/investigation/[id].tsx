import { useLocalSearchParams } from 'expo-router';

import { ScreenPlaceholder } from '@/src/components/layout';

export default function InvestigationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <ScreenPlaceholder
      title="Investigation"
      description="Detailed analysis results for this investigation will be shown here."
      route={`app/investigation/[id].tsx · id: ${id ?? 'unknown'}`}
    />
  );
}
