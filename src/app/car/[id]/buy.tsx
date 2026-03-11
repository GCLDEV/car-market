import { useLocalSearchParams, useRouter } from 'expo-router';
import { BuyScreen } from '@/features/cars/components/BuyScreen';

export default function BuyPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  return (
    <BuyScreen
      carId={id}
      onBack={() => router.back()}
    />
  );
}
