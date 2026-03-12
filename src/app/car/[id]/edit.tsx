import { useLocalSearchParams, useRouter } from 'expo-router';
import { EditCarScreen } from '@/features/cars/components/EditCarScreen';
import { useCar } from '@/features/cars/hooks/useCar';
import { Spinner } from '@/shared/components/ui/spinner';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { useColors } from '@/shared/theme';
import { SafeAreaView } from '@/shared/components/ui/safe-area-view';

export default function EditCarPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const router = useRouter();
  const { data: car, isLoading, isError } = useCar(id);

  if (isLoading || !car) {
    return (
      <SafeAreaView className="flex-1 bg-background-0">
        <Box className="flex-1 items-center justify-center">
          <Spinner size="large" color={colors.accent} />
          <Text size="sm" className="text-typography-400 mt-4">
            Carregando...
          </Text>
        </Box>
      </SafeAreaView>
    );
  }

  if (isError) {
    return (
      <SafeAreaView className="flex-1 bg-background-0">
        <Box className="flex-1 items-center justify-center px-8">
          <Text size="md" className="text-error-500 text-center">
            Erro ao carregar anúncio.
          </Text>
        </Box>
      </SafeAreaView>
    );
  }

  return (
    <EditCarScreen
      car={car}
      onSuccess={() => router.replace(`/car/${id}`)}
      onBack={() => router.back()}
    />
  );
}
