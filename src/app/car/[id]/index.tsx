import { useLocalSearchParams, useRouter } from 'expo-router';
import { CarDetailScreen } from '@/features/cars/components/CarDetailScreen';

export default function CarDetailPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  return (
    <CarDetailScreen
      carId={id}
      onBack={() => router.back()}
      onBuy={(carId) => router.push(`/car/${carId}/buy`)}
      onChat={(carId) => router.push(`/car/${carId}/chat`)}
      onPlayVideo={(carId) => router.push(`/car/${carId}/video`)}
      onConversations={() => router.push('/conversations')}
      onEdit={(carId) => router.push(`/car/${carId}/edit`)}
    />
  );
}
