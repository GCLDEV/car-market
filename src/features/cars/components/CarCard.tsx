import React from 'react';
import { Image } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { VStack } from '@/shared/components/ui/vstack';
import { HStack } from '@/shared/components/ui/hstack';
import { Pressable } from '@/shared/components/ui/pressable';
import { Car } from 'lucide-react-native';
import { formatPrice } from '@/shared/utils/formatPrice';
import { getDisplayImageUrl } from '@/shared/utils/imageUrl';
import { useColors } from '@/shared/theme';
import type { Car as CarType } from '../types';

const STATUS_LABELS: Record<string, string> = {
  ACTIVE: 'Ativo',
  PAUSED: 'Pausado',
  SOLD: 'Vendido',
  INACTIVE: 'Inativo',
};

interface CarCardProps {
  car: CarType;
  onPress: (id: string) => void;
  index?: number;
  showStatusBadge?: boolean;
}

export const CarCard = React.memo(function CarCard({
  car,
  onPress,
  index = 0,
  showStatusBadge = false,
}: CarCardProps) {
  const colors = useColors();
  const statusLabel = car.status && STATUS_LABELS[car.status];
  const showBadge = showStatusBadge && statusLabel && car.status !== 'ACTIVE';

  return (
    <Animated.View entering={FadeInDown.duration(450).delay(index * 80).springify().damping(18)}>
      <Pressable onPress={() => onPress(car.id)}>
        <Box className="bg-background-50 rounded-xl overflow-hidden mb-4">
          <Box className="h-40 bg-background-200 items-center justify-center relative">
            {car.imageUrl ? (
              <Image
                source={{ uri: getDisplayImageUrl(car.imageUrl) ?? car.imageUrl }}
                className="w-full h-full"
                resizeMode="cover"
              />
            ) : (
              <Car size={48} color={colors.text.placeholder} strokeWidth={1.5} />
            )}
            {showBadge && (
              <Box
                className="absolute top-2 right-2 px-2 py-1 rounded-md"
                style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
              >
                <Text size="xs" className="text-typography-0 font-semibold">
                  {statusLabel}
                </Text>
              </Box>
            )}
          </Box>

          <VStack space="xs" className="p-4">
            <Text size="lg" className="text-typography-950 font-bold" numberOfLines={2}>
              {car.title}
            </Text>
            <HStack space="sm" className="items-center">
              <Text size="sm" className="text-typography-500">
                {car.brand} {car.model} • {car.year}
              </Text>
            </HStack>
            <HStack className="justify-between items-center pt-2">
              <Text size="sm" className="text-typography-400">
                {car.mileage.toLocaleString('pt-BR')} km
              </Text>
              <Text size="lg" className="font-bold" style={{ color: colors.accent }}>
                {formatPrice(car.price)}
              </Text>
            </HStack>
          </VStack>
        </Box>
      </Pressable>
    </Animated.View>
  );
});
