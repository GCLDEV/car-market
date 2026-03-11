import { useRouter } from 'expo-router';
import { CreateCarScreen } from '@/features/cars/components/CreateCarScreen';

export default function NewCarPage() {
  const router = useRouter();

  return (
    <CreateCarScreen
      onSuccess={() => router.replace('/')}
      onBack={() => router.back()}
    />
  );
}
