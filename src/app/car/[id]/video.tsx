import { useLocalSearchParams, useRouter } from 'expo-router';
import { CarVideoScreen } from '@/features/cars/components/CarVideoScreen';

export default function CarVideoPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  return (
    <CarVideoScreen
      carId={id}
      onBack={() => router.back()}
      onShare={() => {}}
      onBuy={(carId) => router.push(`/car/${carId}/buy`)}
    />
  );
}
