import { useLocalSearchParams, useRouter } from 'expo-router';
import { CarDetailScreen } from '@/features/cars/components/CarDetailScreen';

export default function CarDetailPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  return (
    <CarDetailScreen
      carId={id}
      onBack={() => router.back()}
    />
  );
}
